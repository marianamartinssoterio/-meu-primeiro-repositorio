// Dados iniciais de exemplo caso o localStorage esteja vazio
const defaultProducts = [
    { id: 1, name: "Monitor UltraWide 29''", sku: "MON-290", category: "Eletrônicos", price: 1250.00, qty: 12 },
    { id: 2, name: "Mouse Sem Fio Ergonômico", sku: "MOU-104", category: "Periféricos", price: 149.90, qty: 3 },
    { id: 3, name: "Cadeira de Escritório Mesh", sku: "CAD-882", category: "Escritório", price: 890.00, qty: 7 },
    { id: 4, name: "Hub USB-C 7 em 1", sku: "HUB-019", category: "Periféricos", price: 185.50, qty: 0 }
];

// Carrega do navegador ou usa os dados padrão
let products = JSON.parse(localStorage.getItem('stockflow_products')) || defaultProducts;

// Elementos do DOM
const tableBody = document.getElementById('product-table-body');
const emptyState = document.getElementById('empty-state');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const modal = document.getElementById('product-modal');
const form = document.getElementById('product-form');

// Salvar no LocalStorage
function saveData() {
    localStorage.setItem('stockflow_products', JSON.stringify(products));
}

// Formatar moeda BRL
function formatCurrency(value) {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Atualizar indicadores (KPIs)
function updateKPIs() {
    const totalItems = products.reduce((acc, item) => acc + item.qty, 0);
    const totalValue = products.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const lowStock = products.filter(item => item.qty < 5).length;

    document.getElementById('kpi-total-items').textContent = totalItems;
    document.getElementById('kpi-total-value').textContent = formatCurrency(totalValue);
    document.getElementById('kpi-low-stock').textContent = lowStock;
}

// Renderizar tabela
function renderProducts() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;

    const filtered = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) || 
                              product.sku.toLowerCase().includes(searchTerm);
        const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    tableBody.innerHTML = '';

    if (filtered.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');

        filtered.forEach(product => {
            // Badge de Status
            let statusBadge = '';
            if (product.qty === 0) {
                statusBadge = `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">Esgotado</span>`;
            } else if (product.qty < 5) {
                statusBadge = `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">Estoque Baixo</span>`;
            } else {
                statusBadge = `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">Em Estoque</span>`;
            }

            const tr = document.createElement('tr');
            tr.className = 'hover:bg-slate-50 transition';
            tr.innerHTML = `
                <td class="py-4 px-6">
                    <div class="font-semibold text-slate-800">${product.name}</div>
                    <div class="text-xs text-slate-400 font-mono mt-0.5">${product.sku}</div>
                </td>
                <td class="py-4 px-6">
                    <span class="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-medium">${product.category}</span>
                </td>
                <td class="py-4 px-6 font-medium text-slate-700">
                    ${formatCurrency(product.price)}
                </td>
                <td class="py-4 px-6">
                    <div class="flex items-center justify-center gap-2">
                        <button onclick="updateQty(${product.id}, -1)" class="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer">-</button>
                        <span class="w-8 text-center font-semibold text-slate-800">${product.qty}</span>
                        <button onclick="updateQty(${product.id}, 1)" class="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer">+</button>
                    </div>
                </td>
                <td class="py-4 px-6">
                    ${statusBadge}
                </td>
                <td class="py-4 px-6 text-right">
                    <button onclick="deleteProduct(${product.id})" title="Excluir produto" class="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition cursor-pointer">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(tr);
        });
    }

    // Recarrega os ícones do Lucide criados dinamicamente
    lucide.createIcons();
    updateKPIs();
}

// Adicionar ou remover quantidade rapidamente
function updateQty(id, change) {
    const product = products.find(p => p.id === id);
    if (product) {
        const newQty = product.qty + change;
        if (newQty >= 0) {
            product.qty = newQty;
            saveData();
            renderProducts();
        }
    }
}

// Excluir produto
function deleteProduct(id) {
    if (confirm('Tem certeza que deseja remover este item do estoque?')) {
        products = products.filter(p => p.id !== id);
        saveData();
        renderProducts();
    }
}

// Controle do Modal
function openModal() {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeModal() {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    form.reset();
}

// Cadastrar novo produto
form.addEventListener('submit', (e) => {
    e.preventDefault();

    const newProduct = {
        id: Date.now(),
        name: document.getElementById('prod-name').value.trim(),
        sku: document.getElementById('prod-sku').value.trim().toUpperCase(),
        category: document.getElementById('prod-category').value,
        price: parseFloat(document.getElementById('prod-price').value),
        qty: parseInt(document.getElementById('prod-qty').value)
    };

    products.unshift(newProduct);
    saveData();
    renderProducts();
    closeModal();
});

// Eventos de Filtro
searchInput.addEventListener('input', renderProducts);
categoryFilter.addEventListener('change', renderProducts);

// Inicialização
renderProducts();