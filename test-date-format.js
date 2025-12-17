// 模拟修复后的formatDate函数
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

// 测试数据
const testCases = [
    { name: '数组格式日期', value: [2025, 12, 17, 8, 22, 51] },
    { name: '字符串格式日期', value: '2025-12-17T08:22:51' },
    { name: '无效日期字符串', value: 'invalid-date' },
    { name: '空值', value: null },
    { name: 'undefined', value: undefined },
    { name: '部分数组（无时间）', value: [2025, 12, 17] },
    { name: '完整数组', value: [2025, 1, 15, 14, 30, 45] } // 注意：1月是0-indexed
];

// 执行测试
console.log('=== 日期格式化函数测试 ===\n');

testCases.forEach(test => {
    const result = formatDate(test.value);
    console.log(`${test.name}: ${JSON.stringify(test.value)} -> "${result}"`);
});

// 测试Spring Boot返回的JSON结构
const mockApiResponse = {
    "code": 200,
    "message": "操作成功",
    "data": [
        {
            "id": 1,
            "orderId": 21,
            "userId": 1,
            "paymentNo": "PAY202512170822513487",
            "amount": 7999.00,
            "paymentMethod": "在线支付",
            "status": 1,
            "paymentTime": [2025, 12, 17, 8, 22, 51],
            "remark": null,
            "createTime": [2025, 12, 17, 8, 22, 51],
            "updateTime": [2025, 12, 17, 8, 22, 51]
        }
    ]
};

console.log('\n=== API响应测试 ===\n');
mockApiResponse.data.forEach(item => {
    console.log(`支付时间: ${JSON.stringify(item.paymentTime)} -> "${formatDate(item.paymentTime)}"`);
    console.log(`创建时间: ${JSON.stringify(item.createTime)} -> "${formatDate(item.createTime)}"`);
});