// ========================================
// CONFIGURACIÓN Y VARIABLES GLOBALES
// ========================================

const API_BASE_URL = 'https://rickandmortyapi.com/api/character';
let currentPage = 1;
let currentSearchTerm = '';

// ========================================
// ELEMENTOS DEL DOM
// ========================================

const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const resetButton = document.getElementById('resetButton');
const charactersContainer = document.getElementById('charactersContainer');
const loadingMessage = document.getElementById('loadingMessage');
const errorMessage = document.getElementById('errorMessage');
const paginationControls = document.getElementById('paginationControls');
const prevButton = document.getElementById('prevButton');
const nextButton = document.getElementById('nextButton');
const pageInfo = document.getElementById('pageInfo');

// ========================================
// FUNCIONES PARA OBTENER DATOS DE LA API
// ========================================

/**
 * Obtiene personajes de la API con paginación y búsqueda
 */
const fetchCharacters = async (page = 1, searchTerm = '') => {
    let url = `${API_BASE_URL}?page=${page}`;
    
    if (searchTerm) {
        url += `&name=${encodeURIComponent(searchTerm)}`;
    }
    
    try {
        showLoading();
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('No se encontraron resultados');
        }
        
        const data = await response.json();
        
        // Extraer los resultados y la info de paginación
        const { results, info } = data;
        
        return { characters: results, pageInfo: info };
        
    } catch (error) {
        console.error('Error al obtener personajes:', error);
        throw error;
    }
};

// ========================================
// FUNCIONES PARA CREAR Y MOSTRAR PERSONAJES
// ========================================

/**
 * Crea una tarjeta HTML para mostrar un personaje
 */
const createCharacterCard = (character) => {
    // Extraer las propiedades que necesitamos del personaje
    const { name, image, species, status, gender, origin, location } = character;
    
    const card = document.createElement('div');
    card.className = 'character-card';
    
    // Función auxiliar para obtener la clase CSS según el estado
    const getStatusClass = (status) => {
        if (status === 'Alive') return 'status-alive';
        if (status === 'Dead') return 'status-dead';
        return 'status-unknown';
    };
    
    // Función auxiliar para traducir el estado
    const translateStatus = (status) => {
        if (status === 'Alive') return 'Vivo';
        if (status === 'Dead') return 'Muerto';
        return 'Desconocido';
    };
    
    // Crear el HTML de la tarjeta
    card.innerHTML = `
        <img src="${image}" alt="${name}" class="character-image">
        <div class="character-info">
            <h2 class="character-name">${name}</h2>
            
            <p class="character-detail">
                <span class="detail-label">Especie:</span> ${species}
            </p>
            
            <p class="character-detail">
                <span class="detail-label">Género:</span> ${gender}
            </p>
            
            <p class="character-detail">
                <span class="detail-label">Origen:</span> ${origin.name}
            </p>
            
            <p class="character-detail">
                <span class="detail-label">Ubicación:</span> ${location.name}
            </p>
            
            <span class="status-badge ${getStatusClass(status)}">
                ${translateStatus(status)}
            </span>
        </div>
    `;
    
    return card;
};

/**
 * Muestra los personajes en el contenedor
 */
const displayCharacters = (characters) => {
    charactersContainer.innerHTML = '';
    
    characters.forEach(character => {
        const card = createCharacterCard(character);
        charactersContainer.appendChild(card);
    });
    
    hideLoading();
    paginationControls.style.display = 'flex';
};

// ========================================
// FUNCIONES DE INTERFAZ (UI)
// ========================================

const showLoading = () => {
    loadingMessage.style.display = 'block';
    charactersContainer.innerHTML = '';
    errorMessage.style.display = 'none';
    paginationControls.style.display = 'none';
};

const hideLoading = () => {
    loadingMessage.style.display = 'none';
};

const showError = () => {
    hideLoading();
    errorMessage.style.display = 'block';
    charactersContainer.innerHTML = '';
    paginationControls.style.display = 'none';
};

/**
 * Actualiza la información de paginación
 */
const updatePaginationInfo = (info) => {
    const { pages } = info;
    
    pageInfo.textContent = `Página ${currentPage} de ${pages}`;
    
    // Deshabilitar botones cuando corresponda
    prevButton.disabled = currentPage === 1;
    nextButton.disabled = currentPage === pages;
};

// ========================================
// FUNCIÓN PRINCIPAL DE CARGA
// ========================================

/**
 * Carga y muestra los personajes de la página actual
 */
const loadCharacters = async (page = 1, searchTerm = '') => {
    try {
        const { characters, pageInfo } = await fetchCharacters(page, searchTerm);
        
        if (!characters || characters.length === 0) {
            showError();
            return;
        }
        
        displayCharacters(characters);
        updatePaginationInfo(pageInfo);
        
    } catch (error) {
        showError();
        console.error('Error al cargar personajes:', error);
    }
};

// ========================================
// MANEJADORES DE EVENTOS
// ========================================

/**
 * Maneja la búsqueda de personajes
 */
const handleSearch = async (event) => {
    event.preventDefault();
    
    const searchTerm = searchInput.value.trim();
    currentSearchTerm = searchTerm;
    currentPage = 1;
    
    await loadCharacters(currentPage, searchTerm);
};

/**
 * Resetea la búsqueda y muestra todos los personajes
 */
const handleReset = async () => {
    searchInput.value = '';
    currentSearchTerm = '';
    currentPage = 1;
    
    await loadCharacters(currentPage);
};

/**
 * Navega a la página anterior
 */
const handlePrevPage = async () => {
    if (currentPage > 1) {
        currentPage--;
        await loadCharacters(currentPage, currentSearchTerm);
    }
};

/**
 * Navega a la página siguiente
 */
const handleNextPage = async () => {
    currentPage++;
    await loadCharacters(currentPage, currentSearchTerm);
};

// ========================================
// REGISTRAR EVENTOS
// ========================================

searchForm.addEventListener('submit', handleSearch);
resetButton.addEventListener('click', handleReset);
prevButton.addEventListener('click', handlePrevPage);
nextButton.addEventListener('click', handleNextPage);

// ========================================
// INICIALIZAR LA APLICACIÓN
// ========================================

const init = () => {
    console.log('🚀 Aplicación Rick & Morty iniciada');
    loadCharacters(1);
};

// Ejecutar cuando el DOM esté cargado
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}