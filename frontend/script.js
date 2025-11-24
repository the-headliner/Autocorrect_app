const API_URL = 'http://localhost:8000';

const elements = {
    wordInput: document.getElementById('wordInput'),
    clearBtn: document.getElementById('clearBtn'),
    maxDistance: document.getElementById('maxDistance'),
    topK: document.getElementById('topK'),
    loading: document.getElementById('loading'),
    resultsContainer: document.getElementById('resultsContainer'),
    suggestions: document.getElementById('suggestions'),
    noResults: document.getElementById('noResults'),
    matrixSection: document.getElementById('matrixSection'),
    matrixContainer: document.getElementById('matrixContainer'),
    word1Display: document.getElementById('word1Display'),
    word2Display: document.getElementById('word2Display')
};

let debounceTimer;

// Event listeners
elements.wordInput.addEventListener('input', handleInput);
elements.clearBtn.addEventListener('click', clearInput);
elements.maxDistance.addEventListener('change', () => {
    if (elements.wordInput.value.trim()) {
        handleInput();
    }
});
elements.topK.addEventListener('change', () => {
    if (elements.wordInput.value.trim()) {
        handleInput();
    }
});

function handleInput() {
    const word = elements.wordInput.value.trim();
    
    // Show/hide clear button
    elements.clearBtn.classList.toggle('visible', word.length > 0);
    
    if (!word) {
        hideAllResults();
        return;
    }
    
    // Debounce API calls
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        getSuggestions(word);
    }, 300);
}

function clearInput() {
    elements.wordInput.value = '';
    elements.clearBtn.classList.remove('visible');
    hideAllResults();
    elements.wordInput.focus();
}

function hideAllResults() {
    elements.loading.classList.add('hidden');
    elements.resultsContainer.classList.add('hidden');
    elements.noResults.classList.add('hidden');
    elements.matrixSection.classList.add('hidden');
}

async function getSuggestions(word) {
    hideAllResults();
    elements.loading.classList.remove('hidden');
    
    try {
        const response = await fetch(`${API_URL}/correct`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                word: word,
                max_distance: parseInt(elements.maxDistance.value),
                top_k: parseInt(elements.topK.value)
            })
        });
        
        if (!response.ok) {
            throw new Error('API request failed');
        }
        
        const data = await response.json();
        displaySuggestions(data);
        
    } catch (error) {
        console.error('Error:', error);
        elements.loading.classList.add('hidden');
        elements.noResults.classList.remove('hidden');
        elements.noResults.innerHTML = `
            <p>⚠️ Error connecting to the API. Make sure the backend is running on port 8000.</p>
            <p style="font-size: 0.9em; color: #999; margin-top: 10px;">Run: <code>uvicorn main:app --reload</code></p>
        `;
    }
}

function displaySuggestions(data) {
    elements.loading.classList.add('hidden');
    
    if (data.suggestions.length === 0) {
        elements.noResults.classList.remove('hidden');
        return;
    }
    
    elements.resultsContainer.classList.remove('hidden');
    elements.suggestions.innerHTML = '';
    
    data.suggestions.forEach((suggestion, index) => {
        const card = document.createElement('div');
        card.className = 'suggestion-card';
        card.innerHTML = `
            <div class="suggestion-word">${suggestion.word}</div>
            <div class="suggestion-distance">Edit Distance: ${suggestion.distance}</div>
        `;
        
        // Click to show matrix visualization
        card.addEventListener('click', () => {
            showMatrix(data.input_word, suggestion.word);
        });
        
        elements.suggestions.appendChild(card);
    });
    
    // Auto-show matrix for the first suggestion
    if (data.suggestions.length > 0) {
        showMatrix(data.input_word, data.suggestions[0].word);
    }
}

async function showMatrix(word1, word2) {
    try {
        const response = await fetch(`${API_URL}/matrix`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                word1: word1,
                word2: word2
            })
        });
        
        if (!response.ok) {
            throw new Error('Matrix API request failed');
        }
        
        const data = await response.json();
        displayMatrix(data);
        
    } catch (error) {
        console.error('Matrix error:', error);
    }
}

function displayMatrix(data) {
    elements.matrixSection.classList.remove('hidden');
    elements.word1Display.textContent = data.word1;
    elements.word2Display.textContent = data.word2;
    
    const matrix = data.matrix;
    const word1 = data.word1;
    const word2 = data.word2;
    
    let tableHTML = '<table class="matrix-table"><tr><th></th><th></th>';
    
    // Header row with word2 characters
    for (let char of word2) {
        tableHTML += `<th>${char}</th>`;
    }
    tableHTML += '</tr>';
    
    // Data rows
    for (let i = 0; i < matrix.length; i++) {
        tableHTML += '<tr>';
        
        // Row header
        if (i === 0) {
            tableHTML += '<th></th>';
        } else {
            tableHTML += `<th>${word1[i-1]}</th>`;
        }
        
        // Data cells
        for (let j = 0; j < matrix[i].length; j++) {
            const isFinal = (i === matrix.length - 1 && j === matrix[i].length - 1);
            const cellClass = isFinal ? 'final-cell' : '';
            tableHTML += `<td class="${cellClass}">${matrix[i][j]}</td>`;
        }
        
        tableHTML += '</tr>';
    }
    
    tableHTML += '</table>';
    elements.matrixContainer.innerHTML = tableHTML;
    
    // Smooth scroll to matrix
    elements.matrixSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Check API connection on load
window.addEventListener('load', async () => {
    try {
        const response = await fetch(`${API_URL}/stats`);
        if (response.ok) {
            const data = await response.json();
            console.log(`✅ Connected to API. Dictionary has ${data.total_words} words.`);
        }
    } catch (error) {
        console.warn('⚠️ Backend not connected. Start the FastAPI server.');
    }
});