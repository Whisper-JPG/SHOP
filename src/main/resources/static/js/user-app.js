const API_BASE = 'http://localhost:8081/api';

const pages = {
    dashboard: renderUserDashboard,
    products: renderProducts,
    cart: renderCart,
    orders: renderUserOrders,
    refunds: renderUserRefunds,
    settings: renderUserSettings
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

async function renderUserDashboard() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '用户中心';
    
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        content.innerHTML = `
            <div class="dashboard">
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>欢迎回来</h3>
                        <div class="number">${user.nickname || user.username}</div>
                        <small>用户中心</small>
                    </div>
                    <div class="stat-icon">👤</div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>我的订单</h3>
                        <div class="number">加载中...</div>
                        <small>总订单数</small>
                    </div>
                    <div class="stat-icon">📦</div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>购物车</h3>
                        <div class="number">加载中...</div>
                        <small>商品数量</small>
                    </div>
                    <div class="stat-icon">🛒</div>
                </div>
            </div>
        `;
        
        // 加载订单数量
        const ordersResponse = await fetch(`${API_BASE}/orders/user/${user.id}`);
        const ordersResult = await ordersResponse.json();
        const ordersCount = ordersResult.data ? ordersResult.data.length : 0;
        document.querySelectorAll('.stat-card')[1].querySelector('.number').textContent = ordersCount;
        
        // 加载购物车数量
        const cartResponse = await fetch(`${API_BASE}/cart/user/${user.id}`);
        const cartResult = await cartResponse.json();
        const cartCount = cartResult.data ? cartResult.data.length : 0;
        document.querySelectorAll('.stat-card')[2].querySelector('.number').textContent = cartCount;
        
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败，请检查后端服务是否启动</div>';
    }
}

async function renderProducts() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '商品浏览';
    
    try {
        const response = await fetch(`${API_BASE}/products`);
        const result = await response.json();
        const products = result.data || [];
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h2>商品列表</h2>
                </div>
                <div class="products-grid">
        `;
        
        if (products.length === 0) {
            html += '<div class="empty-state">暂无商品</div>';
        } else {
            products.forEach(product => {
                html += `
                    <div class="product-card">
                        <div class="product-image">
                            <img src="${product.image || 'https://via.placeholder.com/150'}" alt="${product.name}">
                        </div>
                        <div class="product-info">
                            <h3>${product.name}</h3>
                            <p class="product-description">${product.description || '-'}</p>
                            <div class="product-price">¥${product.price.toFixed(2)}</div>
                            <div class="product-stock">库存: ${product.stock}</div>
                            <button class="btn btn-primary" onclick="addToCart(${product.id})">加入购物车</button>
                        </div>
                    </div>
                `;
            });
        }
        
        html += `
                </div>
            </div>
        `;
        
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
    }
}

async function addToCart(productId) {
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const response = await fetch(`${API_BASE}/cart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: user.id,
                productId: productId,
                quantity: 1
            })
        });
        
        const result = await response.json();
        if (result.code === 200) {
            alert('添加成功');
        } else {
            alert('添加失败：' + (result.message || '未知错误'));
        }
    } catch (error) {
        alert('添加失败：' + (error.message || '网络错误'));
    }
}

async function renderCart() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '购物车';
    
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const response = await fetch(`${API_BASE}/cart/user/${user.id}`);
        const result = await response.json();
        const cartItems = result.data || [];
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h2>购物车</h2>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>商品</th>
                            <th>单价</th>
                            <th>数量</th>
                            <th>小计</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        let total = 0;
        
        if (cartItems.length === 0) {
            html += '<tr><td colspan="5" style="text-align:center">购物车为空</td></tr>';
        } else {
            cartItems.forEach(item => {
                const subtotal = item.price * item.quantity;
                total += subtotal;
                
                html += `
                    <tr>
                        <td>
                            <div class="cart-product-info">
                                <img src="${item.productImage || 'https://via.placeholder.com/50'}" alt="${item.productName}">
                                <span>${item.productName}</span>
                            </div>
                        </td>
                        <td>¥${item.price.toFixed(2)}</td>
                        <td>
                            <div class="quantity-control">
                                <button onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})" ${item.quantity <= 1 ? 'disabled' : ''}>-</button>
                                <span>${item.quantity}</span>
                                <button onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">+</button>
                            </div>
                        </td>
                        <td>¥${subtotal.toFixed(2)}</td>
                        <td class="actions">
                            <button class="btn btn-sm btn-danger" onclick="removeCartItem(${item.id})">删除</button>
                        </td>
                    </tr>
                `;
            });
        }
        
        html += `
                    </tbody>
                </table>
                ${cartItems.length > 0 ? `
                <div class="cart-total">
                    <h3>总计: ¥${total.toFixed(2)}</h3>
                    <button class="btn btn-primary" onclick="checkout()">结算</button>
                </div>
                ` : ''}
            </div>
        `;
        
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<div class="empty-state">加载失败</div>';
    }
}

async function updateCartQuantity(itemId, quantity) {
    if (quantity <= 0) return;
    
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const response = await fetch(`${API_BASE}/cart/user/${user.id}/${itemId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                quantity: quantity
            })
        });
        
        const result = await response.json();
        if (result.code === 200) {
            renderCart();
        } else {
            alert('更新失败：' + (result.message || '未知错误'));
        }
    } catch (error) {
        alert('更新失败：' + (error.message || '网络错误'));
    }
}

async function removeCartItem(itemId) {
    if (!confirm('确定要删除这个商品吗？')) return;
    
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const response = await fetch(`${API_BASE}/cart/user/${user.id}/${itemId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        if (result.code === 200) {
            renderCart();
        } else {
            alert('删除失败：' + (result.message || '未知错误'));
        }
    } catch (error) {
        alert('删除失败：' + (error.message || '网络错误'));
    }
}

async function checkout() {
    // 在支付前先选择收货地址
    showAddressSelectModal();
}

// 全局变量用于存储选中的地址ID
let selectedAddressId = null;

async function showAddressSelectModal() {
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const response = await fetch(`${API_BASE}/addresses/user/${user.id}`);
        const result = await response.json();
        const addresses = result.data || [];
        
        let addressesHTML = '';
        if (addresses.length === 0) {
            addressesHTML = '<div style="text-align: center; padding: 20px;">暂无地址，请添加新地址</div>';
        } else {
            addresses.forEach(address => {
                addressesHTML += `
                    <div class="address-item ${address.isDefault === 1 ? 'default' : ''}" onclick="selectAddress(${address.id}, event)">
                        <div class="address-info">
                            <div class="address-header">
                                <span class="receiver">${address.receiverName} ${address.receiverPhone}</span>
                                ${address.isDefault === 1 ? '<span class="default-badge">默认</span>' : ''}
                            </div>
                            <div class="address-detail">
                                ${address.province} ${address.city} ${address.district} ${address.detailAddress}
                            </div>
                        </div>
                    </div>
                `;
            });
        }
        
        const modalHTML = `
            <div class="modal" style="display: block;">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>选择收货地址</h3>
                        <span class="close" onclick="this.closest('.modal').remove()">&times;</span>
                    </div>
                    <div class="modal-body">
                        <div class="address-list">
                            ${addressesHTML}
                        </div>
                        <div class="address-actions">
                            <button class="btn btn-primary" onclick="showAddAddressModal()">添加新地址</button>
                            <button class="btn btn-success" onclick="confirmAddress()" ${addresses.length === 0 ? 'disabled' : ''}>确认选择</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // 添加样式
        const styleHTML = `
            <style>
                .address-list {
                    margin-bottom: 20px;
                    max-height: 300px;
                    overflow-y: auto;
                }
                
                .address-item {
                    padding: 15px;
                    border: 2px solid #e0e0e0;
                    border-radius: 8px;
                    margin-bottom: 10px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }
                
                .address-item:hover {
                    border-color: #4CAF50;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                }
                
                .address-item.selected {
                    border-color: #4CAF50;
                    background-color: #f0fff0;
                }
                
                .address-item.default {
                    border-color: #ff9800;
                }
                
                .address-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 8px;
                }
                
                .receiver {
                    font-weight: bold;
                    font-size: 16px;
                }
                
                .default-badge {
                    background-color: #ff9800;
                    color: white;
                    padding: 2px 8px;
                    border-radius: 4px;
                    font-size: 12px;
                }
                
                .address-detail {
                    color: #666;
                    line-height: 1.5;
                }
                
                .address-actions {
                    display: flex;
                    justify-content: space-between;
                    padding-top: 15px;
                    border-top: 1px solid #eee;
                }
                
                .add-address-form {
                    display: flex;
                    flex-direction: column;
                    gap: 15px;
                }
                
                .add-address-form input {
                    padding: 10px;
                    border: 1px solid #ddd;
                    border-radius: 4px;
                    font-size: 14px;
                }
                
                .add-address-form .btn-group {
                    display: flex;
                    justify-content: flex-end;
                    gap: 10px;
                    margin-top: 10px;
                }
            </style>
        `;
        
        // 先添加样式
        if (!document.getElementById('address-modal-style')) {
            const styleElement = document.createElement('style');
            styleElement.id = 'address-modal-style';
            styleElement.textContent = styleHTML.replace('<style>', '').replace('</style>', '');
            document.head.appendChild(styleElement);
        }
        
        // 再添加模态窗口
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
    } catch (error) {
        alert('加载地址失败：' + (error.message || '网络错误'));
    }
}

function selectAddress(addressId, event) {
    // 移除之前选中的样式
    document.querySelectorAll('.address-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    // 添加当前选中的样式
    event.target.closest('.address-item').classList.add('selected');
    selectedAddressId = addressId;
}

function confirmAddress() {
    if (selectedAddressId) {
        // 移除地址选择模态窗口
        document.querySelector('.modal').remove();
        // 显示支付方式选择窗口
        showPaymentModal();
    } else {
        alert('请选择收货地址');
    }
}

function showAddAddressModal() {
    const modalHTML = `
        <div class="modal" style="display: block;">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>添加新地址</h3>
                    <span class="close" onclick="this.closest('.modal').remove()">&times;</span>
                </div>
                <div class="modal-body">
                    <form class="add-address-form" onsubmit="return false;">
                        <div>
                            <label>收货人姓名</label>
                            <input type="text" id="receiverName" required>
                        </div>
                        <div>
                            <label>联系电话</label>
                            <input type="tel" id="receiverPhone" required>
                        </div>
                        <div>
                            <label>省份</label>
                            <input type="text" id="province" required>
                        </div>
                        <div>
                            <label>城市</label>
                            <input type="text" id="city" required>
                        </div>
                        <div>
                            <label>区县</label>
                            <input type="text" id="district" required>
                        </div>
                        <div>
                            <label>详细地址</label>
                            <input type="text" id="detailAddress" required>
                        </div>
                        <div>
                            <label>
                                <input type="checkbox" id="isDefault"> 设为默认地址
                            </label>
                        </div>
                        <div class="btn-group">
                            <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">取消</button>
                            <button class="btn btn-primary" onclick="saveAddress()">保存</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

async function saveAddress() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const receiverName = document.getElementById('receiverName').value;
    const receiverPhone = document.getElementById('receiverPhone').value;
    const province = document.getElementById('province').value;
    const city = document.getElementById('city').value;
    const district = document.getElementById('district').value;
    const detailAddress = document.getElementById('detailAddress').value;
    const isDefault = document.getElementById('isDefault').checked ? 1 : 0;
    
    // 验证表单
    if (!receiverName || !receiverPhone || !province || !city || !district || !detailAddress) {
        alert('请填写完整的地址信息');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/addresses`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: user.id,
                receiverName: receiverName,
                receiverPhone: receiverPhone,
                province: province,
                city: city,
                district: district,
                detailAddress: detailAddress,
                isDefault: isDefault
            })
        });
        
        const result = await response.json();
        if (result.code === 200) {
            // 关闭添加地址窗口
            document.querySelector('.modal').remove();
            // 重新加载地址选择窗口
            showAddressSelectModal();
        } else {
            alert('添加地址失败：' + (result.message || '未知错误'));
        }
    } catch (error) {
        alert('添加地址失败：' + (error.message || '网络错误'));
    }
}

function showPaymentModal() {
    const modalHTML = `
        <div class="modal" style="display: block;">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>选择支付方式</h3>
                    <span class="close" onclick="this.closest('.modal').remove()">&times;</span>
                </div>
                <div class="modal-body">
                    <div class="payment-options">
                        <div class="payment-option" onclick="selectPayment('wechat')">
                            <div class="payment-icon">💳</div>
                            <div class="payment-info">
                                <h4>微信支付</h4>
                                <p>安全便捷的支付方式</p>
                            </div>
                        </div>
                        <div class="payment-option" onclick="selectPayment('alipay')">
                            <div class="payment-icon">💸</div>
                            <div class="payment-info">
                                <h4>支付宝</h4>
                                <p>快速安全的支付方式</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 添加样式
    const styleHTML = `
        <style>
            .payment-options {
                display: flex;
                flex-direction: column;
                gap: 15px;
                margin: 20px 0;
            }
            
            .payment-option {
                display: flex;
                align-items: center;
                padding: 15px;
                border: 2px solid #e0e0e0;
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            
            .payment-option:hover {
                border-color: #4CAF50;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                transform: translateY(-2px);
            }
            
            .payment-icon {
                font-size: 32px;
                margin-right: 15px;
            }
            
            .payment-info h4 {
                margin: 0 0 5px 0;
                font-size: 16px;
                color: #333;
            }
            
            .payment-info p {
                margin: 0;
                font-size: 14px;
                color: #666;
            }
        </style>
    `;
    
    // 先添加样式
    if (!document.getElementById('payment-modal-style')) {
        const styleElement = document.createElement('style');
        styleElement.id = 'payment-modal-style';
        styleElement.textContent = styleHTML.replace('<style>', '').replace('</style>', '');
        document.head.appendChild(styleElement);
    }
    
    // 再添加模态窗口
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

async function selectPayment(paymentMethod) {
    // 移除模态窗口
    document.querySelector('.modal').remove();
    
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        // 在订单创建请求中添加支付方式和地址ID信息
        const response = await fetch(`${API_BASE}/orders/user/${user.id}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                paymentMethod: paymentMethod,
                addressId: selectedAddressId
            })
        });
        
        const result = await response.json();
        if (result.code === 200) {
            alert(`${paymentMethod === 'wechat' ? '微信支付' : '支付宝'}支付成功，下单完成！`);
            renderCart();
            renderUserOrders();
        } else {
            alert('下单失败：' + (result.message || '未知错误'));
        }
    } catch (error) {
        alert('下单失败：' + (error.message || '网络错误'));
    }
}

async function renderUserOrders() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '我的订单';
    
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const response = await fetch(`${API_BASE}/orders/user/${user.id}`);
        const result = await response.json();
        const orders = result.data || [];
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h2>我的订单</h2>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>订单号</th>
                            <th>总金额</th>
                            <th>状态</th>
                            <th>创建时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        if (orders.length === 0) {
            html += '<tr><td colspan="5" style="text-align:center">暂无订单</td></tr>';
        } else {
            orders.forEach(order => {
                html += `
                    <tr>
                        <td>${order.id}</td>
                        <td>¥${order.totalAmount.toFixed(2)}</td>
                        <td><span class="status-badge ${order.status === 0 ? 'status-pending' : order.status === 1 ? 'status-processing' : order.status === 2 ? 'status-completed' : order.status === 3 ? 'status-cancelled' : 'status-refunding'}">${getStatusText(order.status)}</span></td>
                        <td>${formatDate(order.createTime)}</td>
                        <td class="actions">
                            <button class="btn btn-sm btn-primary" onclick="viewOrderDetail(${order.id})">查看详情</button>
                            ${order.status === 2 ? '<button class="btn btn-sm btn-warning" onclick="applyRefund(' + order.id + ')">申请退款</button>' : ''}
                            ${order.status !== 4 ? '<button class="btn btn-sm btn-danger" onclick="deleteOrder(' + order.id + ')">删除订单</button>' : ''}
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

function getStatusText(status) {
    switch (status) {
        case 0: return '待支付';
        case 1: return '处理中';
        case 2: return '已完成';
        case 3: return '已取消';
        case 4: return '退款中';
        default: return '未知';
    }
}

async function viewOrderDetail(orderId) {
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        // 并行请求订单信息和订单项数据
        const [orderResponse, itemsResponse] = await Promise.all([
            fetch(`${API_BASE}/orders/user/${user.id}/${orderId}`),
            fetch(`${API_BASE}/orders/user/${user.id}/${orderId}/items`)
        ]);
        
        const orderResult = await orderResponse.json();
        const itemsResult = await itemsResponse.json();
        
        const order = orderResult.data;
        const orderItems = itemsResult.data || [];
        
        let html = `
            <div class="modal" style="display: block;">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>订单详情</h3>
                        <span class="close" onclick="this.closest('.modal').style.display='none'">&times;</span>
                    </div>
                    <div class="modal-body">
                        <p><strong>订单号:</strong> ${order.id}</p>
                        <p><strong>总金额:</strong> ¥${order.totalAmount.toFixed(2)}</p>
                        <p><strong>状态:</strong> <span class="status-badge ${order.status === 0 ? 'status-pending' : order.status === 1 ? 'status-processing' : order.status === 2 ? 'status-completed' : order.status === 3 ? 'status-cancelled' : 'status-refunding'}">${getStatusText(order.status)}</span></p>
                        <p><strong>创建时间:</strong> ${formatDate(order.createTime)}</p>
                        <p><strong>收货人:</strong> ${order.receiverName || '历史订单无地址信息'}</p>
                        <p><strong>收货电话:</strong> ${order.receiverPhone || '历史订单无地址信息'}</p>
                        <p><strong>收货地址:</strong> ${order.shippingAddress || '历史订单无地址信息'}</p>
                        <h4>商品列表:</h4>
                        <ul>
        `;
        
        orderItems.forEach(item => {
            html += `<li>${item.productName} - ¥${item.price.toFixed(2)} x ${item.quantity}</li>`;
        });
        
        html += `
                        </ul>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', html);
    } catch (error) {
        alert('加载失败：' + (error.message || '网络错误'));
        console.error('查看订单详情失败:', error);
    }
}

async function applyRefund(orderId) {
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        // 检查用户是否登录
        if (!localStorage.getItem('isLoggedIn') || !user.id) {
            alert('请先登录');
            window.location.href = 'login.html';
            return;
        }
        
        const reason = prompt('请输入退款原因:');
        if (!reason) return;
        
        const apiUrl = `${API_BASE}/refunds/user/${user.id}`;
        console.log('退款申请API路径:', apiUrl);
        
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orderId: orderId,
                amount: 0, // 系统会自动计算
                reason: reason
            })
        });
        
        console.log('退款申请请求状态:', response.status);
        console.log('退款申请请求状态文本:', response.statusText);
        
        // 检查响应状态
        if (!response.ok) {
            alert('申请失败：网络请求错误，状态码：' + response.status);
            return;
        }
        
        // 尝试解析响应
        let result;
        try {
            result = await response.json();
            console.log('退款申请响应:', result);
        } catch (jsonError) {
            alert('申请失败：响应格式错误，不是有效的JSON');
            return;
        }
        
        if (result.code === 200) {
            alert('申请成功');
            renderUserRefunds();
            renderUserOrders(); // 同时刷新订单列表
        } else {
            alert('申请失败：' + (result.message || '未知错误，响应码：' + result.code));
        }
    } catch (error) {
        alert('申请失败：' + (error.message || '网络错误'));
        console.error('退款申请异常:', error);
    }
}

async function renderUserRefunds() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '退款申请';
    
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const response = await fetch(`${API_BASE}/refunds/user/${user.id}`);
        const result = await response.json();
        const refunds = result.data || [];
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h2>退款申请</h2>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>退款单号</th>
                            <th>订单号</th>
                            <th>金额</th>
                            <th>原因</th>
                            <th>状态</th>
                            <th>申请时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        if (refunds.length === 0) {
            html += '<tr><td colspan="7" style="text-align:center">暂无退款申请</td></tr>';
        } else {
            refunds.forEach(refund => {
                html += `
                    <tr>
                        <td>${refund.id}</td>
                        <td>${refund.orderId}</td>
                        <td>¥${refund.amount.toFixed(2)}</td>
                        <td>${refund.reason}</td>
                        <td><span class="status-badge ${refund.status === 0 ? 'status-pending' : refund.status === 1 ? 'status-approved' : 'status-rejected'}">${getRefundStatusText(refund.status)}</span></td>
                        <td>${formatDate(refund.createTime)}</td>
                        <td class="actions">
                            ${refund.status === 0 ? '<button class="btn btn-sm btn-danger" onclick="cancelRefund(' + refund.id + ')">取消退款</button>' : ''}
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

function getRefundStatusText(status) {
    switch (status) {
        case 0: return '待处理';
        case 1: return '已通过';
        case 2: return '已拒绝';
        default: return '未知';
    }
}

async function cancelRefund(refundId) {
    if (!confirm('确定要取消退款申请吗？')) return;
    
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const response = await fetch(`${API_BASE}/refunds/user/${user.id}/${refundId}`, {
            method: 'DELETE'
        });
        
        let result;
        try {
            result = await response.json();
        } catch (jsonError) {
            alert('取消失败：响应格式错误，不是有效的JSON');
            return;
        }
        
        if (result.code === 200) {
            alert('取消成功');
            renderUserRefunds();
            renderUserOrders(); // 同时刷新订单列表
        } else {
            alert('取消失败：' + (result.message || '未知错误'));
        }
    } catch (error) {
        alert('取消失败：' + (error.message || '网络错误'));
        console.error('取消退款异常:', error);
    }
}

async function deleteOrder(orderId) {
    if (!confirm('确定要删除这个订单吗？删除后将无法恢复。')) return;
    
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const response = await fetch(`${API_BASE}/orders/user/${user.id}/${orderId}`, {
            method: 'DELETE'
        });
        
        let result;
        try {
            result = await response.json();
        } catch (jsonError) {
            alert('删除失败：响应格式错误，不是有效的JSON');
            return;
        }
        
        if (result.code === 200) {
            alert('删除成功');
            renderUserOrders(); // 刷新订单列表
        } else {
            alert('删除失败：' + (result.message || '未知错误'));
        }
    } catch (error) {
        alert('删除失败：' + (error.message || '网络错误'));
        console.error('删除订单异常:', error);
    }
}

function formatDate(dateValue) {
    if (!dateValue) return '';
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
    if (isNaN(date.getTime())) return '';
    
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

async function renderUserSettings() {
    const content = document.getElementById('content');
    const pageTitle = document.getElementById('page-title');
    pageTitle.textContent = '个人设置';
    
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        content.innerHTML = `
            <div class="settings-container">
                <div class="settings-section">
                    <h2>密码修改</h2>
                    <form id="passwordForm" class="settings-form">
                        <div class="form-group">
                            <label for="oldPassword">原密码</label>
                            <input type="password" id="oldPassword" class="form-control" placeholder="请输入原密码" required>
                        </div>
                        <div class="form-group">
                            <label for="newPassword">新密码</label>
                            <input type="password" id="newPassword" class="form-control" placeholder="请输入新密码（至少6个字符）" required>
                        </div>
                        <div class="form-group">
                            <label for="confirmPassword">确认新密码</label>
                            <input type="password" id="confirmPassword" class="form-control" placeholder="请再次输入新密码" required>
                        </div>
                        <div class="form-message" id="passwordMessage"></div>
                        <button type="submit" class="btn btn-primary">修改密码</button>
                    </form>
                </div>
            </div>
        `;
        
        // 绑定表单提交事件
        const passwordForm = document.getElementById('passwordForm');
        const passwordMessage = document.getElementById('passwordMessage');
        
        passwordForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const oldPassword = document.getElementById('oldPassword').value;
            const newPassword = document.getElementById('newPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            // 表单验证
            if (newPassword.length < 6) {
                showMessage(passwordMessage, '密码长度至少为6个字符', 'error');
                return;
            }
            
            if (newPassword !== confirmPassword) {
                showMessage(passwordMessage, '两次输入的密码不一致', 'error');
                return;
            }
            
            try {
                const response = await fetch(`${API_BASE}/users/${user.id}/update-password`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        oldPassword: oldPassword,
                        newPassword: newPassword
                    })
                });
                
                const result = await response.json();
                
                if (result.code === 200) {
                    showMessage(passwordMessage, '密码修改成功！', 'success');
                    passwordForm.reset();
                } else {
                    showMessage(passwordMessage, result.message || '密码修改失败', 'error');
                }
            } catch (error) {
                showMessage(passwordMessage, '网络错误：' + error.message, 'error');
            }
        });
    } catch (error) {
        content.innerHTML = `<div class="empty-state">加载个人设置失败：${error.message}</div>`;
    }
}

function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `form-message message-${type}`;
    element.style.display = 'block';
    
    // 3秒后自动隐藏消息
    setTimeout(() => {
        element.style.display = 'none';
    }, 3000);
}
