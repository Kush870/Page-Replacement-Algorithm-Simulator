// --- Algorithm Logic (FIFO, LRU, Optimal functions) ---
function fifo(pages, f) {
    let s = new Set(), q = [], faults = 0, steps = [];
    for (let p of pages) {
        let isFault = false;
        if (!s.has(p)) {
            isFault = true;
            if (s.size < f) {
                q.push(p); 
                s.add(p);
            } else {
                let old = q.shift();
                s.delete(old);
                s.add(p);
                q.push(p);
            }
            faults++;
        }
        steps.push({ content: [...s], fault: isFault, currentRef: p });
    }
    return {faults, steps};
}

function lru(pages, f) {
    let s = new Set(), pos = {}, faults = 0, steps = [];
    for (let i = 0; i < pages.length; i++) {
        let p = pages[i];
        let isFault = false;
        if (!s.has(p)) {
            isFault = true;
            if (s.size < f) s.add(p);
            else {
                let l = [...s].reduce((a, b) => pos[a] < pos[b] ? a : b);
                s.delete(l);
                s.add(p);
            }
            faults++;
        }
        pos[p] = i;
        steps.push({ content: [...s], fault: isFault, currentRef: p });
    }
    return {faults, steps};
}

function optimal(pages, f) {
    let s = new Set(), faults = 0, steps = [];
    for (let i = 0; i < pages.length; i++) {
        let p = pages[i];
        let isFault = false;
        if (!s.has(p)) {
            isFault = true;
            if (s.size < f) s.add(p);
            else {
                let far = -1, r = null;
                for (let x of s) {
                    let j = pages.indexOf(x, i + 1);
                    if (j === -1) {
                        far = Infinity;
                        r = x;
                        break;
                    }
                    if (j > far) {
                        far = j;
                        r = x;
                    }
                }
                s.delete(r);
                s.add(p);
            }
            faults++;
        }
        steps.push({ content: [...s], fault: isFault, currentRef: p });
    }
    return {faults, steps};
}

// --- Simulation Runner (Uses CSS classes from style.css) ---
function runSimulation() {
    let pagesInput = document.getElementById("pages").value.trim();
    let framesInput = document.getElementById("frames").value.trim();
    let algo = Number(document.getElementById("algo").value);
    let outputDiv = document.getElementById("output");

    // Input Validation
    if (!pagesInput || !framesInput) {
        outputDiv.innerHTML = '<p class="error-message">Please enter both the **Page Reference String** and the **Number of Frames**.</p>';
        return;
    }

    let pages = pagesInput.split(/\s+/).map(p => p.trim()).filter(p => p !== '').map(Number);
    let f = Number(framesInput);

    if (pages.length === 0 || isNaN(f) || f <= 0 || pages.some(isNaN)) {
        outputDiv.innerHTML = '<p class="error-message">Please enter a valid page sequence (numbers separated by spaces) and a valid number of frames (> 0).</p>';
        return;
    }

    // Run Algorithm
    let result = 
        algo === 1 ? fifo(pages, f) :
        algo === 2 ? lru(pages, f) :
                     optimal(pages, f);
    
    let algoName = document.getElementById('algo').options[document.getElementById('algo').selectedIndex].text;

    // Generate HTML Output
    let html = '<h3>' + algoName + ' Simulation Details</h3>';
    
    // Highlighted Faults Summary
    html += '<div class="faults-summary">Total Page Faults: <strong>' + result.faults + '</strong></div>';

    // Detailed Steps Table
    html += '<table>';
    html += '<tr><th>Reference Page (' + pages.join(', ') + ')</th><th>Frame Content</th></tr>';
    
    result.steps.forEach((step, i) => {
        let rowClass = step.fault ? 'step-row-fault' : '';
        let faultIndicator = step.fault ? '<span class="fault-indicator"> (FAULT)</span>' : '';
        
        html += '<tr class="' + rowClass + '">';
        html += '<td>' + step.currentRef + faultIndicator + '</td>';
        html += '<td>' + step.content.join(", ") + '</td>';
        html += '</tr>';
    });
    html += '</table>';

    outputDiv.innerHTML = html;
}