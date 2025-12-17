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
    initMenu();
    loadPage('dashboard');
});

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
                    <button class="btn btn-primary" onclick="showAddUserModal()">添加用户</button>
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
                            <button class="btn btn-sm btn-primary" onclick="editUser(${user.id})">编辑</button>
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
        `;
        
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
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
                    <button class="btn btn-primary" onclick="showAddCategoryModal()">添加分类</button>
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
                            <button class="btn btn-sm btn-primary" onclick="editCategory(${cat.id})">编辑</button>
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
        `;
        
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
    }
}

async function renderProducts() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '商品管理';
    
    try {
        const response = await fetch(`${API_BASE}/products`);
        const result = await response.json();
        const products = result.data || [];
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h2>商品列表</h2>
                    <button class="btn btn-primary" onclick="showAddProductModal()">添加商品</button>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>商品名称</th>
                            <th>价格</th>
                            <th>库存</th>
                            <th>销量</th>
                            <th>状态</th>
                            <th>创建时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        if (products.length === 0) {
            html += '<tr><td colspan="8" style="text-align:center">暂无数据</td></tr>';
        } else {
            products.forEach(prod => {
                html += `
                    <tr>
                        <td>${prod.id}</td>
                        <td>${prod.name}</td>
                        <td>¥${prod.price}</td>
                        <td>${prod.stock}</td>
                        <td>${prod.salesCount || 0}</td>
                        <td><span class="status-badge ${prod.status === 1 ? 'status-active' : 'status-inactive'}">${prod.status === 1 ? '上架' : '下架'}</span></td>
                        <td>${formatDate(prod.createTime)}</td>
                        <td class="actions">
                            <button class="btn btn-sm btn-primary" onclick="editProduct(${prod.id})">编辑</button>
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
        `;
        
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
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
                            <button class="btn btn-sm btn-primary" onclick="viewOrder(${order.id})">查看</button>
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
        `;
        
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
    }
}

async function renderCart() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '购物车管理';
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h2>购物车列表</h2>
            </div>
            <div class="empty-state">
                <div class="icon">🛒</div>
                <p>购物车管理功能</p>
            </div>
        </div>
    `;
}

async function renderPayments() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '支付记录管理';
    
    try {
        // 并行获取支付记录和用户信息
        const [paymentsResponse, usersResponse] = await Promise.all([
            fetch(`${API_BASE}/payments`),
            fetch(`${API_BASE}/users`)
        ]);
        
        const paymentsResult = await paymentsResponse.json();
        const usersResult = await usersResponse.json();
        
        const payments = paymentsResult.data || [];
        const users = usersResult.data || [];
        
        // 创建用户ID到用户信息的映射
        const userMap = new Map();
        users.forEach(user => {
            userMap.set(user.id, user);
        });
        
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
                            <th>用户名</th>
                            <th>用户昵称</th>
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
            html += '<tr><td colspan="10" style="text-align:center">暂无数据</td></tr>';
        } else {
            payments.forEach(payment => {
                const statusText = ['待支付', '已支付', '支付失败'][payment.status] || '未知';
                const user = userMap.get(payment.userId) || {};
                
                html += `
                    <tr>
                        <td>${payment.paymentNo}</td>
                        <td>${payment.orderId}</td>
                        <td>${payment.userId}</td>
                        <td>${user.username || '-'}</td>
                        <td>${user.nickname || '-'}</td>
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
        console.error('加载支付记录失败:', error);
        content.innerHTML = '<div class="empty-state">加载失败</div>';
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
                        <td>${refund.refundNo}</td>
                        <td>${refund.orderId}</td>
                        <td>${refund.userId}</td>
                        <td>¥${refund.amount}</td>
                        <td>${refund.reason || '-'}</td>
                        <td><span class="status-badge status-${refund.status === 1 ? 'completed' : 'pending'}">${statusText}</span></td>
                        <td>${formatDate(refund.refundTime)}</td>
                        <td class="actions">
                            <button class="btn btn-sm btn-success" onclick="approveRefund(${refund.id})">通过</button>
                            <button class="btn btn-sm btn-danger" onclick="rejectRefund(${refund.id})">拒绝</button>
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
                        <td><span style="color: ${prod.stock < 10 ? 'red' : 'green'}">${prod.stock}</span></td>
                        <td>${prod.salesCount || 0}</td>
                        <td><span class="status-badge ${prod.stock > 0 ? 'status-active' : 'status-inactive'}">${prod.stock > 0 ? '有货' : '缺货'}</span></td>
                        <td class="actions">
                            <button class="btn btn-sm btn-primary" onclick="updateStock(${prod.id})">调整库存</button>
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

async function renderAvatars() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '用户头像管理';
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h2>用户头像管理</h2>
            </div>
            <div class="empty-state">
                <div class="icon">👤</div>
                <p>用户头像管理功能</p>
            </div>
        </div>
    `;
}

async function renderAddresses() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '收货地址管理';
    
    content.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h2>收货地址列表</h2>
            </div>
            <div class="empty-state">
                <div class="icon">📍</div>
                <p>收货地址管理功能</p>
            </div>
        </div>
    `;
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

function showAddUserModal() {
    alert('添加用户功能待实现');
}

function editUser(id) {
    alert('编辑用户功能待实现');
}

function showAddCategoryModal() {
    alert('添加分类功能待实现');
}

function editCategory(id) {
    alert('编辑分类功能待实现');
}

function showAddProductModal() {
    alert('添加商品功能待实现');
}

function editProduct(id) {
    alert('编辑商品功能待实现');
}

function viewOrder(id) {
    alert('查看订单详情功能待实现');
}

function approveRefund(id) {
    alert('审批退款功能待实现');
}

function rejectRefund(id) {
    alert('拒绝退款功能待实现');
}

function updateStock(id) {
    alert('调整库存功能待实现');
}
