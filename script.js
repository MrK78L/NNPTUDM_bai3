// API URL
const API_URL = 'https://api.escuelajs.co/api/v1/products';

// State
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let itemsPerPage = 10;
let sortBy = null;
let sortOrder = 'asc';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const itemsPerPageSelect = document.getElementById('itemsPerPage');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const productTableBody = document.getElementById('productTableBody');
const currentPageSpan = document.getElementById('currentPage');
const totalPagesSpan = document.getElementById('totalPages');
const sortNameAscBtn = document.getElementById('sortNameAsc');
const sortNameDescBtn = document.getElementById('sortNameDesc');
const sortPriceAscBtn = document.getElementById('sortPriceAsc');
const sortPriceDescBtn = document.getElementById('sortPriceDesc');

// ============ API CALL - Lấy tất cả sản phẩm ============
async function getAll() {
    try {
        productTableBody.innerHTML = '<tr class="loading"><td colspan="6">⏳ Đang tải dữ liệu...</td></tr>';
        
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Lỗi tải dữ liệu từ API');
        
        allProducts = await response.json();
        filteredProducts = [...allProducts];
        currentPage = 1;
        
        renderTable();
        console.log(`✅ Đã tải ${allProducts.length} sản phẩm`);
    } catch (error) {
        console.error('❌ Lỗi:', error);
        productTableBody.innerHTML = '<tr class="no-results"><td colspan="6">❌ Lỗi tải dữ liệu. Vui lòng thử lại.</td></tr>';
    }
}

// ============ TÌM KIẾM theo Title ============
function handleSearch(event) {
    const searchTerm = event.target.value.toLowerCase().trim();
    
    filteredProducts = allProducts.filter(product => 
        product.title.toLowerCase().includes(searchTerm)
    );
    
    currentPage = 1;
    renderTable();
}

// ============ SẮP XẾP ============
function sortProducts(sortField, order) {
    sortBy = sortField;
    sortOrder = order;
    
    filteredProducts.sort((a, b) => {
        let valueA, valueB;
        
        if (sortField === 'title') {
            valueA = a.title.toLowerCase();
            valueB = b.title.toLowerCase();
        } else if (sortField === 'price') {
            valueA = a.price;
            valueB = b.price;
        }
        
        if (order === 'asc') {
            return valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
        } else {
            return valueA > valueB ? -1 : valueA < valueB ? 1 : 0;
        }
    });
    
    currentPage = 1;
    renderTable();
}

// ============ PHÂN TRANG ============
function getPaginatedProducts() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredProducts.slice(startIndex, endIndex);
}

function getTotalPages() {
    return Math.ceil(filteredProducts.length / itemsPerPage);
}

function renderPagination() {
    const totalPages = getTotalPages();
    currentPageSpan.textContent = currentPage;
    totalPagesSpan.textContent = totalPages;
    
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;
}

function goToPreviousPage() {
    if (currentPage > 1) {
        currentPage--;
        renderTable();
    }
}

function goToNextPage() {
    const totalPages = getTotalPages();
    if (currentPage < totalPages) {
        currentPage++;
        renderTable();
    }
}

// ============ HIỂN THỊ BẢNG ============
function renderTable() {
    const products = getPaginatedProducts();
    
    if (products.length === 0) {
        productTableBody.innerHTML = '<tr class="no-results"><td colspan="6">Không có sản phẩm nào phù hợp.</td></tr>';
        renderPagination();
        return;
    }
    
    productTableBody.innerHTML = products.map((product, index) => {
        const stt = (currentPage - 1) * itemsPerPage + index + 1;
        // Xử lý URL hình ảnh - loại bỏ ngoặc kép nếu có
        let imageUrl = product.images && product.images[0] 
            ? product.images[0].replace(/^"|"$/g, '') 
            : 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23e0e0e0" width="100" height="100"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="12" fill="%23999"%3ENo Image%3C/text%3E%3C/svg%3E';
        
        const categoryName = product.category && product.category.name ? product.category.name : 'N/A';
        const description = product.description ? product.description.substring(0, 100) + '...' : 'Không có mô tả';
        const price = new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(Math.round(product.price * 23500)); // Chuyển đổi USD sang VND
        
        return `
            <tr>
                <td>${stt}</td>
                <td>
                    <img src="${imageUrl}" alt="${product.title}" class="product-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23e0e0e0%22 width=%22100%22 height=%22100%22/%3E%3C/svg%3E'">
                </td>
                <td class="product-name">${escapeHtml(product.title)}</td>
                <td class="product-price">${price}</td>
                <td>
                    <span class="product-category">${escapeHtml(categoryName)}</span>
                </td>
                <td class="product-description">${escapeHtml(description)}</td>
            </tr>
        `;
    }).join('');
    
    renderPagination();
}

// ============ ESCAPE HTML (Bảo vệ XSS) ============
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============ EVENT LISTENERS ============
searchInput.addEventListener('input', handleSearch);

itemsPerPageSelect.addEventListener('change', (e) => {
    itemsPerPage = parseInt(e.target.value);
    currentPage = 1;
    renderTable();
});

prevBtn.addEventListener('click', goToPreviousPage);
nextBtn.addEventListener('click', goToNextPage);

// Sắp xếp theo tên
sortNameAscBtn.addEventListener('click', () => sortProducts('title', 'asc'));
sortNameDescBtn.addEventListener('click', () => sortProducts('title', 'desc'));

// Sắp xếp theo giá
sortPriceAscBtn.addEventListener('click', () => sortProducts('price', 'asc'));
sortPriceDescBtn.addEventListener('click', () => sortProducts('price', 'desc'));

// ============ KHỞI ĐỘNG ============
document.addEventListener('DOMContentLoaded', () => {
    getAll();
});
