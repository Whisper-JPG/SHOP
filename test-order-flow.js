const API_BASE = 'http://localhost:8081/api';

// 测试用户登录
async function login() {
    console.log('登录测试用户...');
    const response = await fetch(`${API_BASE}/users/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            username: 'user2',
            password: '123456'
        })
    });
    const result = await response.json();
    console.log('登录结果:', result);
    if (result.code === 200) {
        return result.data;
    } else {
        throw new Error('登录失败');
    }
}

// 获取用户地址列表
async function getUserAddresses(userId) {
    console.log('获取用户地址列表...');
    const response = await fetch(`${API_BASE}/addresses/user/${userId}`);
    const result = await response.json();
    console.log('地址列表:', result.data || []);
    return result.data || [];
}

// 创建订单
async function createOrder(userId, addressId) {
    console.log('创建订单...');
    const response = await fetch(`${API_BASE}/orders/user/${userId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            paymentMethod: 'wechat',
            addressId: addressId
        })
    });
    const result = await response.json();
    console.log('创建订单结果:', result);
    if (result.code === 200) {
        return result.data;
    } else {
        throw new Error('创建订单失败: ' + (result.message || '未知错误'));
    }
}

// 获取订单详情
async function getOrderDetail(userId, orderId) {
    console.log('获取订单详情...');
    const response = await fetch(`${API_BASE}/orders/user/${userId}/${orderId}`);
    const result = await response.json();
    console.log('订单详情:', result.data);
    return result.data;
}

// 获取用户订单列表
async function getUserOrders(userId) {
    console.log('获取用户订单列表...');
    const response = await fetch(`${API_BASE}/orders/user/${userId}`);
    const result = await response.json();
    console.log('订单列表:', result.data || []);
    return result.data || [];
}

// 主测试函数
async function runTest() {
    try {
        // 1. 登录
        const user = await login();
        
        // 2. 获取用户地址
        const addresses = await getUserAddresses(user.id);
        if (addresses.length === 0) {
            console.error('用户没有地址，请先添加地址');
            return;
        }
        const addressId = addresses[0].id;
        
        // 3. 创建订单
        const order = await createOrder(user.id, addressId);
        
        // 4. 获取订单详情
        const orderDetail = await getOrderDetail(user.id, order.id);
        
        // 5. 验证收货人信息
        console.log('\n=== 收货人信息验证 ===');
        console.log('收货人姓名:', orderDetail.receiverName);
        console.log('收货电话:', orderDetail.receiverPhone);
        console.log('收货地址:', orderDetail.shippingAddress);
        
        // 6. 检查是否成功保存了地址信息
        if (orderDetail.receiverName && orderDetail.receiverPhone && orderDetail.shippingAddress) {
            console.log('✅ 收货人信息已成功保存并返回');
        } else {
            console.error('❌ 收货人信息缺失');
        }
        
        // 7. 获取最新订单列表
        const orders = await getUserOrders(user.id);
        console.log('\n=== 最新订单状态 ===');
        const latestOrder = orders[0];
        console.log('最新订单:', latestOrder);
        
    } catch (error) {
        console.error('测试失败:', error.message);
    }
}

// 运行测试
runTest();