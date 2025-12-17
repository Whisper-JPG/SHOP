const API_BASE = 'http://localhost:8081/api';

const pages = {
    dashboard: renderDashboard,
    users: renderUsers,
    categories: renderCategories,
    products: renderProducts,
    orders: renderOrders,
    cart: renderCart,
    payments: renderPayments,
    refunds: renderRefunds,
    stock: renderStock,
    avatars: renderAvatars,
    addresses: renderAddresses
};

document.addEventListener('DOMContentLoaded', function() {
    checkLogin();
    initMenu();
    initLogout();
    loadPage('dashboard');
});

function checkLogin() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn || isLoggedIn !== 'true') {
        window.location.href = 'login.html';
        return;
    }
    
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userInfoElement = document.querySelector('.user-info');
    if (userInfoElement && user.username) {
        userInfoElement.textContent = user.nickname || user.username;
    }
}

function initLogout() {
    const logoutBtn = document.querySelector('.btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('确定要退出登录吗？')) {
                localStorage.removeItem('user');
                localStorage.removeItem('isLoggedIn');
                window.location.href = 'login.html';
            }
        });
    }
}

function initMenu() {
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            menuItems.forEach(mi => mi.classList.remove('active'));
            this.classList.add('active');
            const page = this.getAttribute('data-page');
            loadPage(page);
        });
    });
}

function loadPage(page) {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    
    if (pages[page]) {
        content.innerHTML = '<div class="loading">加载中...</div>';
        pages[page]();
    }
}

async function renderDashboard() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '管理控制台';
    
    try {
        const response = await fetch(`${API_BASE}/dashboard/data`);
        const result = await response.json();
        const data = result.data;
        
        content.innerHTML = `
            <div class="dashboard">
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>注册用户</h3>
                        <div class="number">${data.userCount || 0}</div>
                        <small>总用户数</small>
                    </div>
                    <div class="stat-icon">👤</div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>商品数量</h3>
                        <div class="number">${data.productCount || 0}</div>
                        <small>总商品数</small>
                    </div>
                    <div class="stat-icon">📦</div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>订单数量</h3>
                        <div class="number">${data.orderCount || 0}</div>
                        <small>总订单数</small>
                    </div>
                    <div class="stat-icon">🏷️</div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>总销售额</h3>
                        <div class="number">¥${data.totalSales || 0}</div>
                        <small>累计销售</small>
                    </div>
                    <div class="stat-icon">💰</div>
                </div>
            </div>
        `;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败，请检查后端服务是否启动</div>';
    }
}

async function renderUsers() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '用户管理';
    
    try {
        const response = await fetch(`${API_BASE}/users`);
        const result = await response.json();
        const users = result.data || [];
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h2>用户列表</h2>
                    <button class="btn btn-primary" onclick="showUserModal()">添加用户</button>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>用户名</th>
                            <th>昵称</th>
                            <th>手机号</th>
                            <th>邮箱</th>
                            <th>状态</th>
                            <th>创建时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        if (users.length === 0) {
            html += '<tr><td colspan="8" style="text-align:center">暂无数据</td></tr>';
        } else {
            users.forEach(user => {
                html += `
                    <tr>
                        <td>${user.id}</td>
                        <td>${user.username}</td>
                        <td>${user.nickname || '-'}</td>
                        <td>${user.phone || '-'}</td>
                        <td>${user.email || '-'}</td>
                        <td><span class="status-badge ${user.status === 1 ? 'status-active' : 'status-inactive'}">${user.status === 1 ? '正常' : '禁用'}</span></td>
                        <td>${formatDate(user.createTime)}</td>
                        <td class="actions">
                            <button class="btn btn-sm btn-primary" onclick="showUserModal(${user.id})">编辑</button>
                            <button class="btn btn-sm btn-danger" onclick="deleteUser(${user.id})">删除</button>
                        </td>
                    </tr>
                `;
            });
        }
        
        html += `
                    </tbody>
                </table>
            </div>
            
            <div id="userModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="userModalTitle">添加用户</h3>
                        <span class="close" onclick="closeModal('userModal')">&times;</span>
                    </div>
                    <form id="userForm" onsubmit="saveUser(event)">
                        <input type="hidden" id="userId">
                        <div class="form-group">
                            <label>用户名 *</label>
                            <input type="text" id="username" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label>密码 *</label>
                            <input type="password" id="password" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label>昵称</label>
                            <input type="text" id="nickname" class="form-control">
                        </div>
                        <div class="form-group">
                            <label>手机号</label>
                            <input type="text" id="phone" class="form-control">
                        </div>
                        <div class="form-group">
                            <label>邮箱</label>
                            <input type="email" id="email" class="form-control">
                        </div>
                        <div class="form-group">
                            <label>状态</label>
                            <select id="status" class="form-control">
                                <option value="1">正常</option>
                                <option value="0">禁用</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <button type="submit" class="btn btn-primary">保存</button>
                            <button type="button" class="btn btn-danger" onclick="closeModal('userModal')">取消</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
    }
}

async function showUserModal(id = null) {
    const modal = document.getElementById('userModal');
    const title = document.getElementById('userModalTitle');
    const form = document.getElementById('userForm');
    
    form.reset();
    document.getElementById('userId').value = '';
    
    if (id) {
        title.textContent = '编辑用户';
        try {
            const response = await fetch(`${API_BASE}/users/${id}`);
            const result = await response.json();
            const user = result.data;
            
            document.getElementById('userId').value = user.id;
            document.getElementById('username').value = user.username;
            document.getElementById('nickname').value = user.nickname || '';
            document.getElementById('phone').value = user.phone || '';
            document.getElementById('email').value = user.email || '';
            document.getElementById('status').value = user.status;
            document.getElementById('password').removeAttribute('required');
        } catch (error) {
            alert('加载用户信息失败');
            return;
        }
    } else {
        title.textContent = '添加用户';
        document.getElementById('password').setAttribute('required', 'required');
    }
    
    modal.classList.add('active');
}

async function saveUser(event) {
    event.preventDefault();
    
    const id = document.getElementById('userId').value;
    const data = {
        username: document.getElementById('username').value,
        password: document.getElementById('password').value,
        nickname: document.getElementById('nickname').value,
        phone: document.getElementById('phone').value,
        email: document.getElementById('email').value,
        status: parseInt(document.getElementById('status').value)
    };
    
    try {
        let response;
        if (id) {
            response = await fetch(`${API_BASE}/users/${id}`, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch(`${API_BASE}/users`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
        }
        
        const result = await response.json();
        if (result.code === 200) {
            alert('保存成功');
            closeModal('userModal');
            renderUsers();
        } else {
            alert('保存失败：' + result.message);
        }
    } catch (error) {
        alert('保存失败');
    }
}

async function deleteUser(id) {
    if (!confirm('确定要删除该用户吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE}/users/${id}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.code === 200) {
            alert('删除成功');
            renderUsers();
        } else {
            alert('删除失败：' + result.message);
        }
    } catch (error) {
        alert('删除失败');
    }
}

async function renderCategories() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '商品分类管理';
    
    try {
        const response = await fetch(`${API_BASE}/categories`);
        const result = await response.json();
        const categories = result.data || [];
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h2>分类列表</h2>
                    <button class="btn btn-primary" onclick="showCategoryModal()">添加分类</button>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>分类名称</th>
                            <th>描述</th>
                            <th>排序</th>
                            <th>状态</th>
                            <th>创建时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        if (categories.length === 0) {
            html += '<tr><td colspan="7" style="text-align:center">暂无数据</td></tr>';
        } else {
            categories.forEach(cat => {
                html += `
                    <tr>
                        <td>${cat.id}</td>
                        <td>${cat.name}</td>
                        <td>${cat.description || '-'}</td>
                        <td>${cat.sortOrder}</td>
                        <td><span class="status-badge ${cat.status === 1 ? 'status-active' : 'status-inactive'}">${cat.status === 1 ? '启用' : '禁用'}</span></td>
                        <td>${formatDate(cat.createTime)}</td>
                        <td class="actions">
                            <button class="btn btn-sm btn-primary" onclick="showCategoryModal(${cat.id})">编辑</button>
                            <button class="btn btn-sm btn-danger" onclick="deleteCategory(${cat.id})">删除</button>
                        </td>
                    </tr>
                `;
            });
        }
        
        html += `
                    </tbody>
                </table>
            </div>
            
            <div id="categoryModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="categoryModalTitle">添加分类</h3>
                        <span class="close" onclick="closeModal('categoryModal')">&times;</span>
                    </div>
                    <form id="categoryForm" onsubmit="saveCategory(event)">
                        <input type="hidden" id="categoryId">
                        <div class="form-group">
                            <label>分类名称 *</label>
                            <input type="text" id="categoryName" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label>描述</label>
                            <textarea id="categoryDescription" class="form-control"></textarea>
                        </div>
                        <div class="form-group">
                            <label>排序</label>
                            <input type="number" id="categorySortOrder" class="form-control" value="0">
                        </div>
                        <div class="form-group">
                            <label>状态</label>
                            <select id="categoryStatus" class="form-control">
                                <option value="1">启用</option>
                                <option value="0">禁用</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <button type="submit" class="btn btn-primary">保存</button>
                            <button type="button" class="btn btn-danger" onclick="closeModal('categoryModal')">取消</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
    }
}

async function showCategoryModal(id = null) {
    const modal = document.getElementById('categoryModal');
    const title = document.getElementById('categoryModalTitle');
    const form = document.getElementById('categoryForm');
    
    form.reset();
    document.getElementById('categoryId').value = '';
    
    if (id) {
        title.textContent = '编辑分类';
        try {
            const response = await fetch(`${API_BASE}/categories/${id}`);
            const result = await response.json();
            const category = result.data;
            
            document.getElementById('categoryId').value = category.id;
            document.getElementById('categoryName').value = category.name;
            document.getElementById('categoryDescription').value = category.description || '';
            document.getElementById('categorySortOrder').value = category.sortOrder;
            document.getElementById('categoryStatus').value = category.status;
        } catch (error) {
            alert('加载分类信息失败');
            return;
        }
    } else {
        title.textContent = '添加分类';
    }
    
    modal.classList.add('active');
}

async function saveCategory(event) {
    event.preventDefault();
    
    const id = document.getElementById('categoryId').value;
    const data = {
        name: document.getElementById('categoryName').value,
        description: document.getElementById('categoryDescription').value,
        sortOrder: parseInt(document.getElementById('categorySortOrder').value),
        status: parseInt(document.getElementById('categoryStatus').value),
        parentId: 0
    };
    
    try {
        let response;
        if (id) {
            response = await fetch(`${API_BASE}/categories/${id}`, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch(`${API_BASE}/categories`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
        }
        
        const result = await response.json();
        if (result.code === 200) {
            alert('保存成功');
            closeModal('categoryModal');
            renderCategories();
        } else {
            alert('保存失败：' + result.message);
        }
    } catch (error) {
        alert('保存失败');
    }
}

async function deleteCategory(id) {
    if (!confirm('确定要删除该分类吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE}/categories/${id}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.code === 200) {
            alert('删除成功');
            renderCategories();
        } else {
            alert('删除失败：' + result.message);
        }
    } catch (error) {
        alert('删除失败');
    }
}

async function renderProducts() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '商品管理';
    
    try {
        const [productsRes, categoriesRes] = await Promise.all([
            fetch(`${API_BASE}/products`),
            fetch(`${API_BASE}/categories`)
        ]);
        
        const productsResult = await productsRes.json();
        const categoriesResult = await categoriesRes.json();
        const products = productsResult.data || [];
        window.categoriesData = categoriesResult.data || [];
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h2>商品列表</h2>
                    <button class="btn btn-primary" onclick="showProductModal()">添加商品</button>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>商品名称</th>
                            <th>分类</th>
                            <th>价格</th>
                            <th>库存</th>
                            <th>销量</th>
                            <th>状态</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        if (products.length === 0) {
            html += '<tr><td colspan="8" style="text-align:center">暂无数据</td></tr>';
        } else {
            products.forEach(prod => {
                const category = window.categoriesData.find(c => c.id === prod.categoryId);
                html += `
                    <tr>
                        <td>${prod.id}</td>
                        <td>${prod.name}</td>
                        <td>${category ? category.name : '-'}</td>
                        <td>¥${prod.price}</td>
                        <td>${prod.stock}</td>
                        <td>${prod.salesCount || 0}</td>
                        <td><span class="status-badge ${prod.status === 1 ? 'status-active' : 'status-inactive'}">${prod.status === 1 ? '上架' : '下架'}</span></td>
                        <td class="actions">
                            <button class="btn btn-sm btn-primary" onclick="showProductModal(${prod.id})">编辑</button>
                            <button class="btn btn-sm btn-danger" onclick="deleteProduct(${prod.id})">删除</button>
                        </td>
                    </tr>
                `;
            });
        }
        
        html += `
                    </tbody>
                </table>
            </div>
            
            <div id="productModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="productModalTitle">添加商品</h3>
                        <span class="close" onclick="closeModal('productModal')">&times;</span>
                    </div>
                    <form id="productForm" onsubmit="saveProduct(event)">
                        <input type="hidden" id="productId">
                        <div class="form-group">
                            <label>商品名称 *</label>
                            <input type="text" id="productName" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label>分类 *</label>
                            <select id="productCategoryId" class="form-control" required>
                                <option value="">请选择分类</option>
                                ${window.categoriesData.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>商品描述</label>
                            <textarea id="productDescription" class="form-control"></textarea>
                        </div>
                        <div class="form-group">
                            <label>价格 *</label>
                            <input type="number" step="0.01" id="productPrice" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label>原价</label>
                            <input type="number" step="0.01" id="productOriginalPrice" class="form-control">
                        </div>
                        <div class="form-group">
                            <label>库存 *</label>
                            <input type="number" id="productStock" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label>状态</label>
                            <select id="productStatus" class="form-control">
                                <option value="1">上架</option>
                                <option value="0">下架</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <button type="submit" class="btn btn-primary">保存</button>
                            <button type="button" class="btn btn-danger" onclick="closeModal('productModal')">取消</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
    }
}

async function showProductModal(id = null) {
    const modal = document.getElementById('productModal');
    const title = document.getElementById('productModalTitle');
    const form = document.getElementById('productForm');
    
    form.reset();
    document.getElementById('productId').value = '';
    
    if (id) {
        title.textContent = '编辑商品';
        try {
            const response = await fetch(`${API_BASE}/products/${id}`);
            const result = await response.json();
            const product = result.data;
            
            document.getElementById('productId').value = product.id;
            document.getElementById('productName').value = product.name;
            document.getElementById('productCategoryId').value = product.categoryId;
            document.getElementById('productDescription').value = product.description || '';
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productOriginalPrice').value = product.originalPrice || '';
            document.getElementById('productStock').value = product.stock;
            document.getElementById('productStatus').value = product.status;
        } catch (error) {
            alert('加载商品信息失败');
            return;
        }
    } else {
        title.textContent = '添加商品';
    }
    
    modal.classList.add('active');
}

async function saveProduct(event) {
    event.preventDefault();
    
    const id = document.getElementById('productId').value;
    const data = {
        name: document.getElementById('productName').value,
        categoryId: parseInt(document.getElementById('productCategoryId').value),
        description: document.getElementById('productDescription').value,
        price: parseFloat(document.getElementById('productPrice').value),
        originalPrice: parseFloat(document.getElementById('productOriginalPrice').value) || null,
        stock: parseInt(document.getElementById('productStock').value),
        status: parseInt(document.getElementById('productStatus').value),
        salesCount: 0
    };
    
    try {
        let response;
        if (id) {
            response = await fetch(`${API_BASE}/products/${id}`, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch(`${API_BASE}/products`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
        }
        
        const result = await response.json();
        if (result.code === 200) {
            alert('保存成功');
            closeModal('productModal');
            renderProducts();
        } else {
            alert('保存失败：' + result.message);
        }
    } catch (error) {
        alert('保存失败');
    }
}

async function deleteProduct(id) {
    if (!confirm('确定要删除该商品吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE}/products/${id}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.code === 200) {
            alert('删除成功');
            renderProducts();
        } else {
            alert('删除失败：' + result.message);
        }
    } catch (error) {
        alert('删除失败');
    }
}

async function renderOrders() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '订单管理';
    
    try {
        const response = await fetch(`${API_BASE}/orders`);
        const result = await response.json();
        const orders = result.data || [];
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h2>订单列表</h2>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>订单号</th>
                            <th>用户ID</th>
                            <th>总金额</th>
                            <th>状态</th>
                            <th>支付方式</th>
                            <th>收货人</th>
                            <th>创建时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        if (orders.length === 0) {
            html += '<tr><td colspan="8" style="text-align:center">暂无数据</td></tr>';
        } else {
            orders.forEach(order => {
                const statusText = ['待支付', '待发货', '待收货', '已完成', '已取消'][order.status] || '未知';
                html += `
                    <tr>
                        <td>${order.orderNo}</td>
                        <td>${order.userId}</td>
                        <td>¥${order.totalAmount}</td>
                        <td><span class="status-badge status-${order.status >= 3 ? 'completed' : 'pending'}">${statusText}</span></td>
                        <td>${order.paymentMethod || '-'}</td>
                        <td>${order.receiverName || '-'}</td>
                        <td>${formatDate(order.createTime)}</td>
                        <td class="actions">
                            <button class="btn btn-sm btn-primary" onclick="viewOrderDetail(${order.id})">查看</button>
                            ${order.status < 3 ? `<button class="btn btn-sm btn-success" onclick="updateOrderStatus(${order.id}, ${order.status + 1})">下一步</button>` : ''}
                            <button class="btn btn-sm btn-danger" onclick="deleteOrder(${order.id})">删除</button>
                        </td>
                    </tr>
                `;
            });
        }
        
        html += `
                    </tbody>
                </table>
            </div>
            
            <div id="orderDetailModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>订单详情</h3>
                        <span class="close" onclick="closeModal('orderDetailModal')">&times;</span>
                    </div>
                    <div id="orderDetailContent"></div>
                </div>
            </div>
        `;
        
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
    }
}

async function viewOrderDetail(orderId) {
    try {
        const [orderRes, itemsRes] = await Promise.all([
            fetch(`${API_BASE}/orders/${orderId}`),
            fetch(`${API_BASE}/orders/${orderId}/items`)
        ]);
        
        const orderResult = await orderRes.json();
        const itemsResult = await itemsRes.json();
        const order = orderResult.data;
        const items = itemsResult.data || [];
        
        const statusText = ['待支付', '待发货', '待收货', '已完成', '已取消'][order.status] || '未知';
        
        let html = `
            <div style="padding: 20px;">
                <h4>订单信息</h4>
                <p><strong>订单号：</strong>${order.orderNo}</p>
                <p><strong>用户ID：</strong>${order.userId}</p>
                <p><strong>总金额：</strong>¥${order.totalAmount}</p>
                <p><strong>状态：</strong>${statusText}</p>
                <p><strong>支付方式：</strong>${order.paymentMethod || '-'}</p>
                <p><strong>收货人：</strong>${order.receiverName || '-'}</p>
                <p><strong>收货电话：</strong>${order.receiverPhone || '-'}</p>
                <p><strong>收货地址：</strong>${order.shippingAddress || '-'}</p>
                <p><strong>备注：</strong>${order.remark || '-'}</p>
                
                <h4 style="margin-top: 20px;">订单明细</h4>
                <table style="width: 100%; margin-top: 10px;">
                    <thead>
                        <tr>
                            <th>商品名称</th>
                            <th>单价</th>
                            <th>数量</th>
                            <th>小计</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        items.forEach(item => {
            html += `
                <tr>
                    <td>${item.productName}</td>
                    <td>¥${item.price}</td>
                    <td>${item.quantity}</td>
                    <td>¥${item.totalPrice}</td>
                </tr>
            `;
        });
        
        html += `
                    </tbody>
                </table>
            </div>
        `;
        
        document.getElementById('orderDetailContent').innerHTML = html;
        document.getElementById('orderDetailModal').classList.add('active');
    } catch (error) {
        alert('加载订单详情失败');
    }
}

async function updateOrderStatus(orderId, newStatus) {
    const statusText = ['待支付', '待发货', '待收货', '已完成'][newStatus];
    if (!confirm(`确定要将订单状态更新为"${statusText}"吗？`)) return;
    
    try {
        const response = await fetch(`${API_BASE}/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({status: newStatus})
        });
        
        const result = await response.json();
        if (result.code === 200) {
            alert('状态更新成功');
            renderOrders();
        } else {
            alert('状态更新失败：' + result.message);
        }
    } catch (error) {
        alert('状态更新失败');
    }
}

async function deleteOrder(id) {
    if (!confirm('确定要删除该订单吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE}/orders/${id}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.code === 200) {
            alert('删除成功');
            renderOrders();
        } else {
            alert('删除失败：' + result.message);
        }
    } catch (error) {
        alert('删除失败');
    }
}

async function renderCart() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '购物车管理';
    
    let html = `
        <div class="card">
            <div class="card-header">
                <h2>购物车管理</h2>
                <div>
                    <input type="number" id="searchUserId" placeholder="输入用户ID" style="padding: 8px; margin-right: 10px; border: 1px solid #ddd; border-radius: 4px;">
                    <button class="btn btn-primary" onclick="searchUserCart()">查询用户购物车</button>
                </div>
            </div>
            <div id="cartContent" style="padding: 20px;">
                <p style="color: #7f8c8d;">请输入用户ID查询该用户的购物车数据</p>
            </div>
        </div>
    `;
    
    content.innerHTML = html;
}

async function searchUserCart() {
    const userId = document.getElementById('searchUserId').value;
    const cartContent = document.getElementById('cartContent');
    
    if (!userId) {
        cartContent.innerHTML = '<p style="color: #e74c3c;">请输入用户ID</p>';
        return;
    }
    
    cartContent.innerHTML = '<div class="loading">加载中...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/cart/user/${userId}`);
        const result = await response.json();
        const cartItems = result.data || [];
        
        if (cartItems.length === 0) {
            cartContent.innerHTML = `<p style="color: #7f8c8d;">用户 ${userId} 的购物车为空</p>`;
            return;
        }
        
        let total = 0;
        let html = `
            <h3>用户 ${userId} 的购物车</h3>
            <table style="width: 100%; margin-top: 20px;">
                <thead>
                    <tr>
                        <th>商品ID</th>
                        <th>商品名称</th>
                        <th>单价</th>
                        <th>数量</th>
                        <th>小计</th>
                        <th>是否选中</th>
                        <th>添加时间</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        cartItems.forEach(item => {
            const subtotal = item.price * item.quantity;
            total += subtotal;
            html += `
                <tr>
                    <td>${item.productId}</td>
                    <td>${item.productName}</td>
                    <td>¥${item.price}</td>
                    <td>${item.quantity}</td>
                    <td>¥${subtotal.toFixed(2)}</td>
                    <td><span class="status-badge ${item.selected === 1 ? 'status-active' : 'status-inactive'}">${item.selected === 1 ? '已选中' : '未选中'}</span></td>
                    <td>${formatDate(item.createTime)}</td>
                    <td class="actions">
                        <button class="btn btn-sm btn-danger" onclick="deleteCartItem(${item.id})">删除</button>
                    </td>
                </tr>
            `;
        });
        
        html += `
                </tbody>
            </table>
            <div style="margin-top: 20px; text-align: right;">
                <h3>总计：¥${total.toFixed(2)}</h3>
                <button class="btn btn-danger" onclick="clearUserCart(${userId})">清空购物车</button>
            </div>
        `;
        
        cartContent.innerHTML = html;
    } catch (error) {
        cartContent.innerHTML = '<p style="color: #e74c3c;">加载失败</p>';
    }
}

async function deleteCartItem(id) {
    if (!confirm('确定要删除该购物车项吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE}/cart/${id}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.code === 200) {
            alert('删除成功');
            searchUserCart();
        } else {
            alert('删除失败：' + result.message);
        }
    } catch (error) {
        alert('删除失败');
    }
}

async function clearUserCart(userId) {
    if (!confirm('确定要清空该用户的购物车吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE}/cart/user/${userId}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.code === 200) {
            alert('清空成功');
            searchUserCart();
        } else {
            alert('清空失败：' + result.message);
        }
    } catch (error) {
        alert('清空失败');
    }
}

async function renderPayments() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '支付记录管理';
    
    try {
        const response = await fetch(`${API_BASE}/payments`);
        const result = await response.json();
        const payments = result.data || [];
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h2>支付记录列表</h2>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>支付单号</th>
                            <th>订单ID</th>
                            <th>用户ID</th>
                            <th>金额</th>
                            <th>支付方式</th>
                            <th>状态</th>
                            <th>支付时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        if (payments.length === 0) {
            html += '<tr><td colspan="8" style="text-align:center">暂无数据</td></tr>';
        } else {
            payments.forEach(payment => {
                const statusText = ['待支付', '已支付', '支付失败'][payment.status] || '未知';
                html += `
                    <tr>
                        <td>${payment.paymentNo || '-'}</td>
                        <td>${payment.orderId}</td>
                        <td>${payment.userId}</td>
                        <td>¥${payment.amount}</td>
                        <td>${payment.paymentMethod || '-'}</td>
                        <td><span class="status-badge status-${payment.status === 1 ? 'completed' : 'pending'}">${statusText}</span></td>
                        <td>${formatDate(payment.paymentTime)}</td>
                        <td class="actions">
                            <button class="btn btn-sm btn-danger" onclick="deletePayment(${payment.id})">删除</button>
                        </td>
                    </tr>
                `;
            });
        }
        
        html += `
                    </tbody>
                </table>
            </div>
        `;
        
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
    }
}

async function deletePayment(id) {
    if (!confirm('确定要删除该支付记录吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE}/payments/${id}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.code === 200) {
            alert('删除成功');
            renderPayments();
        } else {
            alert('删除失败：' + result.message);
        }
    } catch (error) {
        alert('删除失败');
    }
}

async function renderRefunds() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '退款记录管理';
    
    try {
        const response = await fetch(`${API_BASE}/refunds`);
        const result = await response.json();
        const refunds = result.data || [];
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h2>退款记录列表</h2>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>退款单号</th>
                            <th>订单ID</th>
                            <th>用户ID</th>
                            <th>金额</th>
                            <th>原因</th>
                            <th>状态</th>
                            <th>退款时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        if (refunds.length === 0) {
            html += '<tr><td colspan="8" style="text-align:center">暂无数据</td></tr>';
        } else {
            refunds.forEach(refund => {
                const statusText = ['待审核', '已退款', '已拒绝'][refund.status] || '未知';
                html += `
                    <tr>
                        <td>${refund.refundNo || '-'}</td>
                        <td>${refund.orderId}</td>
                        <td>${refund.userId}</td>
                        <td>¥${refund.amount}</td>
                        <td>${refund.reason || '-'}</td>
                        <td><span class="status-badge status-${refund.status === 1 ? 'completed' : 'pending'}">${statusText}</span></td>
                        <td>${formatDate(refund.refundTime)}</td>
                        <td class="actions">
                            ${refund.status === 0 ? `
                                <button class="btn btn-sm btn-success" onclick="updateRefundStatus(${refund.id}, 1)">通过</button>
                                <button class="btn btn-sm btn-warning" onclick="updateRefundStatus(${refund.id}, 2)">拒绝</button>
                            ` : ''}
                            <button class="btn btn-sm btn-danger" onclick="deleteRefund(${refund.id})">删除</button>
                        </td>
                    </tr>
                `;
            });
        }
        
        html += `
                    </tbody>
                </table>
            </div>
        `;
        
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
    }
}

async function updateRefundStatus(refundId, newStatus) {
    const statusText = ['', '通过', '拒绝'][newStatus];
    if (!confirm(`确定要${statusText}该退款申请吗？`)) return;
    
    try {
        const response = await fetch(`${API_BASE}/refunds/${refundId}/status`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({status: newStatus})
        });
        
        const result = await response.json();
        if (result.code === 200) {
            alert('操作成功');
            renderRefunds();
        } else {
            alert('操作失败：' + result.message);
        }
    } catch (error) {
        alert('操作失败');
    }
}

async function deleteRefund(id) {
    if (!confirm('确定要删除该退款记录吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE}/refunds/${id}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.code === 200) {
            alert('删除成功');
            renderRefunds();
        } else {
            alert('删除失败：' + result.message);
        }
    } catch (error) {
        alert('删除失败');
    }
}

async function renderStock() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '商品库存管理';
    
    try {
        const response = await fetch(`${API_BASE}/products`);
        const result = await response.json();
        const products = result.data || [];
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h2>库存列表</h2>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>商品ID</th>
                            <th>商品名称</th>
                            <th>当前库存</th>
                            <th>销量</th>
                            <th>状态</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        if (products.length === 0) {
            html += '<tr><td colspan="6" style="text-align:center">暂无数据</td></tr>';
        } else {
            products.forEach(prod => {
                html += `
                    <tr>
                        <td>${prod.id}</td>
                        <td>${prod.name}</td>
                        <td><span style="color: ${prod.stock < 10 ? 'red' : 'green'}; font-weight: bold;">${prod.stock}</span></td>
                        <td>${prod.salesCount || 0}</td>
                        <td><span class="status-badge ${prod.stock > 0 ? 'status-active' : 'status-inactive'}">${prod.stock > 0 ? '有货' : '缺货'}</span></td>
                        <td class="actions">
                            <button class="btn btn-sm btn-primary" onclick="showStockModal(${prod.id}, '${prod.name}', ${prod.stock})">调整库存</button>
                        </td>
                    </tr>
                `;
            });
        }
        
        html += `
                    </tbody>
                </table>
            </div>
            
            <div id="stockModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>调整库存</h3>
                        <span class="close" onclick="closeModal('stockModal')">&times;</span>
                    </div>
                    <div style="padding: 20px;">
                        <input type="hidden" id="stockProductId">
                        <p><strong>商品：</strong><span id="stockProductName"></span></p>
                        <p><strong>当前库存：</strong><span id="stockCurrentValue"></span></p>
                        <div class="form-group">
                            <label>新库存数量 *</label>
                            <input type="number" id="stockNewValue" class="form-control" required min="0">
                        </div>
                        <div class="form-group">
                            <button class="btn btn-primary" onclick="updateStock()">确认调整</button>
                            <button class="btn btn-danger" onclick="closeModal('stockModal')">取消</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
    }
}

function showStockModal(productId, productName, currentStock) {
    document.getElementById('stockProductId').value = productId;
    document.getElementById('stockProductName').textContent = productName;
    document.getElementById('stockCurrentValue').textContent = currentStock;
    document.getElementById('stockNewValue').value = currentStock;
    document.getElementById('stockModal').classList.add('active');
}

async function updateStock() {
    const productId = document.getElementById('stockProductId').value;
    const newStock = parseInt(document.getElementById('stockNewValue').value);
    
    if (isNaN(newStock) || newStock < 0) {
        alert('请输入有效的库存数量');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/products/${productId}`);
        const result = await response.json();
        const product = result.data;
        
        product.stock = newStock;
        
        const updateResponse = await fetch(`${API_BASE}/products/${productId}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(product)
        });
        
        const updateResult = await updateResponse.json();
        if (updateResult.code === 200) {
            alert('库存调整成功');
            closeModal('stockModal');
            renderStock();
        } else {
            alert('库存调整失败：' + updateResult.message);
        }
    } catch (error) {
        alert('库存调整失败');
    }
}

async function renderAvatars() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '用户头像管理';
    
    try {
        const response = await fetch(`${API_BASE}/users`);
        const result = await response.json();
        const users = result.data || [];
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h2>用户头像列表</h2>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>用户ID</th>
                            <th>用户名</th>
                            <th>昵称</th>
                            <th>头像预览</th>
                            <th>头像URL</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        if (users.length === 0) {
            html += '<tr><td colspan="6" style="text-align:center">暂无数据</td></tr>';
        } else {
            users.forEach(user => {
                html += `
                    <tr>
                        <td>${user.id}</td>
                        <td>${user.username}</td>
                        <td>${user.nickname || '-'}</td>
                        <td>${user.avatar ? `<img src="${user.avatar}" style="width: 50px; height: 50px; border-radius: 50%; object-fit: cover;" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'50\' height=\'50\'%3E%3Crect fill=\'%23ddd\' width=\'50\' height=\'50\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%23999\' font-size=\'12\'%3E无图%3C/text%3E%3C/svg%3E'">` : '<span style="color: #999;">暂无头像</span>'}</td>
                        <td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${user.avatar || ''}">${user.avatar || '-'}</td>
                        <td class="actions">
                            <button class="btn btn-sm btn-primary" onclick="showAvatarModal(${user.id}, '${user.username}', '${user.avatar || ''}')">设置头像</button>
                        </td>
                    </tr>
                `;
            });
        }
        
        html += `
                    </tbody>
                </table>
            </div>
            
            <div id="avatarModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>设置用户头像</h3>
                        <span class="close" onclick="closeModal('avatarModal')">&times;</span>
                    </div>
                    <div style="padding: 20px;">
                        <input type="hidden" id="avatarUserId">
                        <p><strong>用户：</strong><span id="avatarUsername"></span></p>
                        
                        <div style="margin-bottom: 20px;">
                            <div style="display: flex; gap: 10px; margin-bottom: 15px;">
                                <button class="btn btn-primary" onclick="switchUploadMode('file')" id="btnFileMode" style="flex: 1;">📷 上传图片</button>
                                <button class="btn" onclick="switchUploadMode('url')" id="btnUrlMode" style="flex: 1; background: #6c757d; color: white;">🔗 输入URL</button>
                            </div>
                        </div>
                        
                        <div id="fileUploadMode" style="display: block;">
                            <div class="form-group">
                                <label>选择图片文件 *</label>
                                <div style="margin-top: 10px;">
                                    <input type="file" id="avatarFile" accept="image/*" style="display: none;" onchange="handleFileSelect(event)">
                                    <div style="border: 2px dashed #ddd; border-radius: 8px; padding: 30px; text-align: center; cursor: pointer; transition: all 0.3s;" onclick="document.getElementById('avatarFile').click()" id="dropZone">
                                        <div style="font-size: 48px; margin-bottom: 10px;">🖼️</div>
                                        <p style="color: #7f8c8d; margin: 0;">点击选择图片或拖拽到此处</p>
                                        <small style="color: #adb5bd; display: block; margin-top: 5px;">支持 JPG、PNG、GIF、WEBP 等格式，最大 5MB</small>
                                    </div>
                                    <div id="fileInfo" style="margin-top: 10px; display: none;">
                                        <p style="color: #28a745; margin: 0;"><strong>✓</strong> <span id="fileName"></span></p>
                                        <small style="color: #6c757d;"><span id="fileSize"></span></small>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div id="urlUploadMode" style="display: none;">
                            <div class="form-group">
                                <label>头像URL *</label>
                                <input type="url" id="avatarUrl" class="form-control" placeholder="请输入头像图片的URL地址">
                                <small style="color: #7f8c8d; margin-top: 5px; display: block;">示例：https://example.com/avatar.jpg</small>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>头像预览</label>
                            <div style="margin-top: 10px; text-align: center;">
                                <img id="avatarPreview" src="" style="width: 120px; height: 120px; border-radius: 50%; object-fit: cover; display: none; border: 3px solid #ddd; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" onerror="this.style.display='none'; document.getElementById('avatarError').style.display='block';">
                                <p id="avatarError" style="color: #e74c3c; display: none;">图片加载失败</p>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <button class="btn btn-primary" onclick="saveAvatar()" id="btnSaveAvatar" style="width: 100%;">保存头像</button>
                            <button class="btn btn-danger" onclick="closeModal('avatarModal')" style="width: 100%; margin-top: 10px;">取消</button>
                        </div>
                        
                        <div id="uploadProgress" style="display: none; margin-top: 15px;">
                            <div style="background: #e9ecef; border-radius: 4px; height: 8px; overflow: hidden;">
                                <div id="progressBar" style="background: #28a745; height: 100%; width: 0%; transition: width 0.3s;"></div>
                            </div>
                            <p style="text-align: center; margin-top: 5px; color: #6c757d; font-size: 12px;" id="progressText">上传中...</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        content.innerHTML = html;
        
        const avatarUrlInput = document.getElementById('avatarUrl');
        if (avatarUrlInput) {
            avatarUrlInput.addEventListener('input', function() {
                const url = this.value.trim();
                const preview = document.getElementById('avatarPreview');
                const error = document.getElementById('avatarError');
                
                if (url) {
                    preview.src = url;
                    preview.style.display = 'block';
                    error.style.display = 'none';
                } else {
                    preview.style.display = 'none';
                    error.style.display = 'none';
                }
            });
        }
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
    }
}

let currentUploadMode = 'file';
let selectedFile = null;

function switchUploadMode(mode) {
    currentUploadMode = mode;
    const fileMode = document.getElementById('fileUploadMode');
    const urlMode = document.getElementById('urlUploadMode');
    const btnFile = document.getElementById('btnFileMode');
    const btnUrl = document.getElementById('btnUrlMode');
    
    if (mode === 'file') {
        fileMode.style.display = 'block';
        urlMode.style.display = 'none';
        btnFile.style.background = '';
        btnFile.className = 'btn btn-primary';
        btnUrl.style.background = '#6c757d';
        btnUrl.className = 'btn';
    } else {
        fileMode.style.display = 'none';
        urlMode.style.display = 'block';
        btnFile.style.background = '#6c757d';
        btnFile.className = 'btn';
        btnUrl.style.background = '';
        btnUrl.className = 'btn btn-primary';
    }
    
    document.getElementById('avatarPreview').style.display = 'none';
    document.getElementById('avatarError').style.display = 'none';
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
        alert('请选择图片文件');
        return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
        alert('图片大小不能超过 5MB');
        return;
    }
    
    selectedFile = file;
    
    document.getElementById('fileName').textContent = file.name;
    document.getElementById('fileSize').textContent = formatFileSize(file.size);
    document.getElementById('fileInfo').style.display = 'block';
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById('avatarPreview');
        preview.src = e.target.result;
        preview.style.display = 'block';
        document.getElementById('avatarError').style.display = 'none';
    };
    reader.readAsDataURL(file);
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function showAvatarModal(userId, username, currentAvatar) {
    document.getElementById('avatarUserId').value = userId;
    document.getElementById('avatarUsername').textContent = username;
    
    selectedFile = null;
    currentUploadMode = 'file';
    
    document.getElementById('avatarFile').value = '';
    document.getElementById('avatarUrl').value = currentAvatar || '';
    document.getElementById('fileInfo').style.display = 'none';
    document.getElementById('uploadProgress').style.display = 'none';
    
    switchUploadMode('file');
    
    const preview = document.getElementById('avatarPreview');
    const error = document.getElementById('avatarError');
    
    if (currentAvatar) {
        preview.src = currentAvatar;
        preview.style.display = 'block';
        error.style.display = 'none';
    } else {
        preview.style.display = 'none';
        error.style.display = 'none';
    }
    
    document.getElementById('avatarModal').classList.add('active');
    
    setupDragAndDrop();
}

function setupDragAndDrop() {
    const dropZone = document.getElementById('dropZone');
    if (!dropZone) return;
    
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.style.borderColor = '#667eea';
            dropZone.style.background = '#f0f4ff';
        }, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.style.borderColor = '#ddd';
            dropZone.style.background = '';
        }, false);
    });
    
    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
            document.getElementById('avatarFile').files = files;
            handleFileSelect({target: {files: files}});
        }
    }, false);
}

async function saveAvatar() {
    const userId = document.getElementById('avatarUserId').value;
    const saveBtn = document.getElementById('btnSaveAvatar');
    const progressDiv = document.getElementById('uploadProgress');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    
    let avatarUrl = '';
    
    if (currentUploadMode === 'file') {
        if (!selectedFile) {
            alert('请选择要上传的图片');
            return;
        }
        
        saveBtn.disabled = true;
        saveBtn.textContent = '上传中...';
        progressDiv.style.display = 'block';
        progressBar.style.width = '0%';
        progressText.textContent = '上传中...';
        
        try {
            const formData = new FormData();
            formData.append('file', selectedFile);
            
            progressBar.style.width = '30%';
            
            const uploadResponse = await fetch(`${API_BASE}/upload/avatar`, {
                method: 'POST',
                body: formData
            });
            
            progressBar.style.width = '60%';
            
            const uploadResult = await uploadResponse.json();
            
            if (uploadResult.code !== 200) {
                throw new Error(uploadResult.message || '上传失败');
            }
            
            avatarUrl = `${API_BASE}${uploadResult.data.url}`;
            progressBar.style.width = '80%';
            progressText.textContent = '保存中...';
            
        } catch (error) {
            alert('图片上传失败：' + error.message);
            saveBtn.disabled = false;
            saveBtn.textContent = '保存头像';
            progressDiv.style.display = 'none';
            return;
        }
    } else {
        avatarUrl = document.getElementById('avatarUrl').value.trim();
        if (!avatarUrl) {
            alert('请输入头像URL');
            return;
        }
        saveBtn.disabled = true;
        saveBtn.textContent = '保存中...';
    }
    
    try {
        const userResponse = await fetch(`${API_BASE}/users/${userId}`);
        const userResult = await userResponse.json();
        const user = userResult.data;
        
        user.avatar = avatarUrl;
        
        const response = await fetch(`${API_BASE}/users/${userId}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(user)
        });
        
        const result = await response.json();
        
        if (currentUploadMode === 'file') {
            progressBar.style.width = '100%';
            progressText.textContent = '完成!';
        }
        
        if (result.code === 200) {
            alert('头像设置成功');
            closeModal('avatarModal');
            renderAvatars();
        } else {
            alert('设置失败：' + result.message);
        }
    } catch (error) {
        alert('设置失败：' + error.message);
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = '保存头像';
        if (currentUploadMode === 'file') {
            setTimeout(() => {
                progressDiv.style.display = 'none';
            }, 1000);
        }
    }
}

async function renderAddresses() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '收货地址管理';
    
    let html = `
        <div class="card">
            <div class="card-header">
                <h2>收货地址管理</h2>
                <div>
                    <input type="number" id="searchAddressUserId" placeholder="输入用户ID" style="padding: 8px; margin-right: 10px; border: 1px solid #ddd; border-radius: 4px;">
                    <button class="btn btn-primary" onclick="searchUserAddresses()">查询用户地址</button>
                </div>
            </div>
            <div id="addressContent" style="padding: 20px;">
                <p style="color: #7f8c8d;">请输入用户ID查询该用户的收货地址</p>
            </div>
        </div>
        
        <div id="addressModal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 id="addressModalTitle">添加地址</h3>
                    <span class="close" onclick="closeModal('addressModal')">&times;</span>
                </div>
                <form id="addressForm" onsubmit="saveAddress(event)">
                    <input type="hidden" id="addressId">
                    <input type="hidden" id="addressUserId">
                    <div class="form-group">
                        <label>收货人 *</label>
                        <input type="text" id="receiverName" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label>联系电话 *</label>
                        <input type="tel" id="receiverPhone" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label>省份 *</label>
                        <input type="text" id="province" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label>城市 *</label>
                        <input type="text" id="city" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label>区县 *</label>
                        <input type="text" id="district" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label>详细地址 *</label>
                        <textarea id="detailAddress" class="form-control" required></textarea>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" id="isDefault"> 设为默认地址
                        </label>
                    </div>
                    <div class="form-group">
                        <button type="submit" class="btn btn-primary">保存</button>
                        <button type="button" class="btn btn-danger" onclick="closeModal('addressModal')">取消</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    content.innerHTML = html;
}

async function searchUserAddresses() {
    const userId = document.getElementById('searchAddressUserId').value;
    const addressContent = document.getElementById('addressContent');
    
    if (!userId) {
        addressContent.innerHTML = '<p style="color: #e74c3c;">请输入用户ID</p>';
        return;
    }
    
    addressContent.innerHTML = '<div class="loading">加载中...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/addresses/user/${userId}`);
        const result = await response.json();
        const addresses = result.data || [];
        
        if (addresses.length === 0) {
            addressContent.innerHTML = `
                <p style="color: #7f8c8d;">用户 ${userId} 还没有添加收货地址</p>
                <button class="btn btn-primary" onclick="showAddressModal(null, ${userId})">为该用户添加地址</button>
            `;
            return;
        }
        
        let html = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3>用户 ${userId} 的收货地址</h3>
                <button class="btn btn-primary" onclick="showAddressModal(null, ${userId})">添加地址</button>
            </div>
            <table style="width: 100%;">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>收货人</th>
                        <th>联系电话</th>
                        <th>所在地区</th>
                        <th>详细地址</th>
                        <th>默认地址</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        addresses.forEach(addr => {
            html += `
                <tr>
                    <td>${addr.id}</td>
                    <td>${addr.receiverName}</td>
                    <td>${addr.receiverPhone}</td>
                    <td>${addr.province} ${addr.city} ${addr.district}</td>
                    <td>${addr.detailAddress}</td>
                    <td><span class="status-badge ${addr.isDefault === 1 ? 'status-active' : 'status-inactive'}">${addr.isDefault === 1 ? '默认' : '普通'}</span></td>
                    <td class="actions">
                        <button class="btn btn-sm btn-primary" onclick="showAddressModal(${addr.id}, ${userId})">编辑</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteAddress(${addr.id})">删除</button>
                    </td>
                </tr>
            `;
        });
        
        html += `
                </tbody>
            </table>
        `;
        
        addressContent.innerHTML = html;
    } catch (error) {
        addressContent.innerHTML = '<p style="color: #e74c3c;">加载失败</p>';
    }
}

async function showAddressModal(id = null, userId = null) {
    const modal = document.getElementById('addressModal');
    const title = document.getElementById('addressModalTitle');
    const form = document.getElementById('addressForm');
    
    form.reset();
    document.getElementById('addressId').value = '';
    document.getElementById('addressUserId').value = userId || '';
    
    if (id) {
        title.textContent = '编辑地址';
        try {
            const response = await fetch(`${API_BASE}/addresses/${id}`);
            const result = await response.json();
            const address = result.data;
            
            document.getElementById('addressId').value = address.id;
            document.getElementById('addressUserId').value = address.userId;
            document.getElementById('receiverName').value = address.receiverName;
            document.getElementById('receiverPhone').value = address.receiverPhone;
            document.getElementById('province').value = address.province;
            document.getElementById('city').value = address.city;
            document.getElementById('district').value = address.district;
            document.getElementById('detailAddress').value = address.detailAddress;
            document.getElementById('isDefault').checked = address.isDefault === 1;
        } catch (error) {
            alert('加载地址信息失败');
            return;
        }
    } else {
        title.textContent = '添加地址';
    }
    
    modal.classList.add('active');
}

async function saveAddress(event) {
    event.preventDefault();
    
    const id = document.getElementById('addressId').value;
    const userId = document.getElementById('addressUserId').value;
    const data = {
        userId: parseInt(userId),
        receiverName: document.getElementById('receiverName').value,
        receiverPhone: document.getElementById('receiverPhone').value,
        province: document.getElementById('province').value,
        city: document.getElementById('city').value,
        district: document.getElementById('district').value,
        detailAddress: document.getElementById('detailAddress').value,
        isDefault: document.getElementById('isDefault').checked ? 1 : 0
    };
    
    try {
        let response;
        if (id) {
            response = await fetch(`${API_BASE}/addresses/${id}`, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch(`${API_BASE}/addresses`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
        }
        
        const result = await response.json();
        if (result.code === 200) {
            alert('保存成功');
            closeModal('addressModal');
            searchUserAddresses();
        } else {
            alert('保存失败：' + result.message);
        }
    } catch (error) {
        alert('保存失败');
    }
}

async function deleteAddress(id) {
    if (!confirm('确定要删除该地址吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE}/addresses/${id}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.code === 200) {
            alert('删除成功');
            searchUserAddresses();
        } else {
            alert('删除失败：' + result.message);
        }
    } catch (error) {
        alert('删除失败');
    }
}

function formatDate(dateValue) {
    if (!dateValue) return '-';
    let date;
    
    // 处理后端返回的数组格式 [year, month, day, hour, minute, second]
    if (Array.isArray(dateValue)) {
        // 注意：JavaScript中月份是0-indexed，需要减去1
        date = new Date(
            dateValue[0],     // year
            dateValue[1] - 1, // month (0-indexed)
            dateValue[2],     // day
            dateValue[3] || 0, // hour
            dateValue[4] || 0, // minute
            dateValue[5] || 0  // second
        );
    } else {
        // 处理字符串格式
        date = new Date(dateValue);
    }
    
    // 验证日期是否有效
    if (isNaN(date.getTime())) return '-';
    
    return date.toLocaleString('zh-CN');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
    }
}
