// ==UserScript==
// @name         Netdata V3 简体中文（本地面板）
// @namespace    openwrt-netdata
// @version      0.4.0
// @description  翻译本机和局域网 Netdata V3 的导航、时间控件及常用图表标题。
// @include      /^https?:\/\/(?:localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+):19999\/v3\//
// @run-at       document-end
// @grant        none
// ==/UserScript==

(() => {
    'use strict';
    if (location.port !== '19999') return;

    const labels = new Map(Object.entries({
        'Main menu': '主菜单', 'Recently visited': '最近访问', 'Monitor': '监控',
        'Explore': '数据浏览', 'Troubleshoot': '故障排查', 'Servers': '服务器',
        'Nodes': '节点', 'Metrics': '指标', 'Live': '实时', 'Logs': '日志',
        'Alerts': '告警', 'Anomalies': '异常分析', 'Events': '事件',
        'Configuration': '配置', 'Info': '信息', 'Dashboard': '仪表盘',
        'Dashboards': '仪表盘', 'Integrations': '集成', 'AI Insights': 'AI 洞察',
        'Uptime': '运行时长', 'Space Settings': '空间设置', 'Early access': '抢先体验',
        'User': '用户', 'Sign in': '登录', 'Sign In': '登录', 'Sign out': '退出登录', 'Back': '返回',
        'Search': '搜索', 'Filter': '筛选', 'Filters': '筛选条件', 'Reset': '重置',
        'Clear': '清除', 'Apply': '应用', 'Refresh': '刷新', 'Download': '下载',
        'Save': '保存', 'Cancel': '取消', 'Close': '关闭', 'Select all': '全选',
        'Play': '开始监控', 'Playing': '监控中', 'Paused': '已暂停', 'Pause': '暂停刷新',
        'Force Play': '后台持续刷新', 'Force play': '后台持续刷新', 'now': '现在',
        'Resume': '恢复刷新', 'Node info': '节点信息', 'System info': '系统信息',
        'Sections': '指标分类', 'System': '系统', 'Overview': '概览', 'Compute': '处理器与负载',
        'Memory': '内存', 'Storage': '存储', 'Network': '网络', 'Hardware': '硬件',
        'Processes': '进程', 'Synthetic': '主动监测', 'CPU Idle Jitter': 'CPU 空闲抖动',
        'Total Disk Reads': '磁盘读取速率', 'Total Disk Writes': '磁盘写入速率',
        'Avg CPU per Node': 'CPU 平均使用率', 'Avg CPU': 'CPU 平均使用率',
        'Avg Used RAM per Node': '内存平均使用率', 'Avg Used RAM': '内存平均使用率',
        'Total Network Inbound': '网络接收速率', 'Total Network Outbound': '网络发送速率',
        'Top Nodes by CPU': 'CPU 使用率排行', 'Top Nodes by Used RAM': '内存使用率排行',
        'Avg System Load (1 min)': '1 分钟负载',
        'Total CPU utilization': 'CPU 使用率', 'System load': '系统负载',
        'System RAM': '系统内存', 'System swap': '交换空间',
        'Name': '名称', 'Last': '最新', 'Mean': '平均', 'Max': '最大',
        'Min': '最小', 'Anomaly': '异常', 'Raised': '已触发', 'Running': '运行中',
        'Misconfigured': '配置错误', 'Silencing Rules': '静默规则',
        'Health Configuration': '健康检查配置', 'New Alert': '新建告警',
        'No data to display': '暂无可显示的数据', 'Sources': '来源',
        'Network interfaces': '网络接口', 'Block devices': '块设备', 'Mount points': '挂载点',
        'Nodes Anomalies Over Time': '节点异常趋势', 'Affected Nodes': '受影响节点',
        'Affected Areas': '受影响区域', 'Count': '数量', 'Rate %': '比率 %',
        'No dynamic configuration here': '暂无动态配置',
        'No running component supports dynamic configuration.': '当前运行的组件均不支持动态配置。',
        "Logs couldn't be loaded": '无法加载日志',
        'In this room, no node has logs collection configured.': '当前分组中没有启用日志采集的节点。',
        'Learn about monitoring logs with Netdata': '了解如何配置日志监控',
        'Learn about monitoring logs with Netdata.': '了解如何配置日志监控。',
        'No filters': '未筛选', 'filter or jump…': '筛选或跳转到图表…', 'AR': '异常率',
        'Correlations': '关联分析', 'Metric correlations': '指标关联分析',
        'Compare, drill down, correlate': '对比、明细与关联分析',
        'Filter or jump to a chart': '筛选或跳转到图表', 'Anomaly rate on each section': '各分区异常率',
        'Anomaly rate': '异常率', 'Show filters': '显示筛选条件', 'Hide filters': '隐藏筛选条件',
        'Chart info': '图表信息', 'Source unit': '原始单位', 'Move tile': '移动图块',
        'More': '更多', 'Full screen': '全屏', 'Exit full screen': '退出全屏',
        'Collapse main menu': '收起主菜单', 'Expand main menu': '展开主菜单',
        'Collapse Metrics menu': '收起指标菜单', 'Expand Metrics menu': '展开指标菜单',
        'Live, pause automatic refresh': '监控中，暂停自动刷新', 'Paused, resume automatic refresh': '已暂停，恢复自动刷新',
        'Live · now': '实时 · 现在', 'From': '从', 'To': '到', 'Add new': '新增',
        'Beijing, Chongqing, Hong Kong, Urumqi': '北京、重庆、香港、乌鲁木齐',
        'Load': '负载', 'Clock': '系统时钟', 'Entropy': '系统熵', 'Usage': '使用情况',
        'Available': '可用内存', 'Activity': '活动情况', 'Committed': '已提交内存',
        'Page Faults': '缺页', 'Reclaiming': '内存回收', 'Writeback': '回写',
        'Swap': '交换空间', 'Kernel': '内核', 'Slab': '内核对象缓存', 'Optimization': '优化',
        'Zram': '压缩内存', 'Hugepages': '大页内存', 'Ballooning': '虚拟机内存调节',
        'Total I/O': '总 I/O', 'Disks': '磁盘', 'Latency': '延迟', 'Utilization': '利用率',
        'Mount Points': '挂载点', 'Used Space': '已用空间', 'Used Files': '已用文件节点',
        'Total Traffic': '总流量', 'Interfaces': '网络接口', 'Traffic': '流量',
        'Packets': '数据包', 'Errors': '错误', 'Status': '状态', 'Sockets': '套接字',
        'Raw': '原始套接字', 'Frag': '分片', 'Firewall': '防火墙', 'Conntrack': '连接跟踪',
        'Interrupts': '中断', 'SoftIRQs': '软中断', 'Softirqs': '软中断',
        'System Load Average': '系统平均负载', 'System Clock Status': '系统时钟状态',
        'System Clock Synchronization State': '系统时钟同步状态',
        'Computed Time Offset Between Local System and Reference Clock': '系统时钟与参考时钟的偏差',
        'Available Entropy': '可用熵', 'System Uptime': '系统运行时间',
        'System Swap': '系统交换空间', 'Available RAM for applications': '应用可用内存',
        'Committed (Allocated) Memory': '已提交内存', 'Memory Page Faults': '缺页次数',
        'Memory Paged from/to disk': '内存与磁盘间的页面换入换出', 'Memory Reclaiming': '内存回收',
        'Memory Used by Kernel': '内核内存占用', 'Reclaimable Kernel Memory': '可回收的内核内存',
        'Memory Ballooning Operations': '虚拟机内存调节操作', 'Writeback Memory': '内存回写',
        'Out of Memory Kills': '内存不足导致的进程终止', 'Out of Memory Protection': '内存不足保护',
        'Direct Memory Mappings': '直接内存映射', 'Swap I/O': '交换空间 I/O',
        'Swap Memory Cached in RAM': '内存中的交换缓存', 'Transparent HugePages Memory': '透明大页内存',
        'Details of Transparent HugePages Usage': '透明大页使用详情',
        'Transparent Huge Page Fault Allocations': '透明大页缺页分配',
        'Transparent Huge Page File Allocations': '文件透明大页分配',
        'Transparent Huge Page Splits': '透明大页拆分', 'Transparent Huge Pages Compaction': '透明大页整理',
        'Transparent Huge Pages Collapsed by khugepaged': 'khugepaged 合并的透明大页',
        'Transparent Huge Pages Swap Out': '透明大页换出', 'Transparent Huge Zero Page Allocations': '透明大零页分配',
        'ZRAM Compression Ratio (original to compressed)': 'ZRAM 压缩比（原始大小 / 压缩后大小）',
        'ZRAM Efficiency': 'ZRAM 效率', 'ZRAM Memory Savings': 'ZRAM 节省的内存',
        'ZRAM Memory Usage': 'ZRAM 内存占用', 'Disk I/O': '磁盘读写',
        'Disk I/O Bandwidth': '磁盘读写带宽', 'Disk Busy Time': '磁盘忙碌时间',
        'Disk Backlog': '磁盘积压时间', 'Disk Space Usage': '磁盘空间使用量',
        'Disk Files (inodes) Usage': '磁盘文件节点使用量', 'Disk Utilization Time': '磁盘利用率',
        'Disk Total I/O Time': '磁盘 I/O 总耗时', 'Disk Total I/O Time for Extended Operations': '磁盘扩展操作总耗时',
        'Disk Completed I/O Operations': '已完成的磁盘 I/O 操作', 'Disk Current I/O Operations': '进行中的磁盘 I/O 操作',
        'Disk Completed Extended I/O Operations': '已完成的磁盘扩展 I/O 操作',
        'Disk Merged Operations': '磁盘合并操作', 'Disk Merged Discard Operations': '磁盘合并丢弃操作',
        'Average Service Time': '平均服务时间', 'Amount of Discarded Data': '丢弃的数据量',
        'Average Amount of Discarded Data': '平均丢弃数据量', 'Average Completed I/O Operation Bandwidth': '每次 I/O 平均数据量',
        'Average Completed I/O Operation Time': '每次 I/O 平均耗时',
        'Average Completed Extended I/O Operation Time': '每次扩展 I/O 平均耗时',
        'Bandwidth': '带宽', 'Physical Network Interfaces Aggregated Bandwidth': '物理网络接口总带宽',
        'Interface Drops': '接口丢包', 'Interface Errors': '接口错误', 'Interface Speed': '接口速率',
        'Interface MTU': '接口最大传输单元', 'Interface Duplex State': '接口双工状态',
        'Interface FIFO Buffer Errors': '接口 FIFO 缓冲区错误', 'Interface Operational State': '接口运行状态',
        'Interface Physical Link State': '物理链路状态', 'Network Interface Events': '网络接口事件',
        'CPU Interrupts': 'CPU 中断', 'CPU Context Switches': 'CPU 上下文切换',
        'System interrupts': '系统中断', 'System softirqs': '系统软中断', 'Started Processes': '新启动的进程',
        'System Processes': '系统进程', 'System Active Processes': '系统活动进程',
        'File Descriptors': '文件描述符', 'File Descriptors Utilization': '文件描述符使用率',
        'Connection Tracker Changes': '连接跟踪表变化', 'Connection Tracker Connections': '连接跟踪数',
        'Connection Tracker Errors': '连接跟踪错误', 'Connection Tracker Expectations': '预期连接',
        'Connection Tracker New Connections': '新建连接', 'Connection Tracker Searches': '连接跟踪查找',
        'Netdata CPU usage': 'Netdata CPU 使用率', 'Netdata Memory': 'Netdata 内存占用',
        'Netdata Memory Buffers': 'Netdata 内存缓冲区', 'Netdata Network Traffic': 'Netdata 网络流量',
        'Netdata uptime': 'Netdata 运行时间', 'Netdata Web API Clients': 'Netdata Web API 客户端',
        'Netdata Web API Requests Received': 'Netdata Web API 请求数', 'Netdata Web API Response Time': 'Netdata Web API 响应时间',
        'Netdata Time-Series Collected Samples': '采集的时序样本', 'Netdata Time-Series DB Queries': '时序数据库查询',
        'Netdata Time-Series DB Samples Read': '读取的时序样本', 'Netdata Time-Series Points Generated': '生成的时序数据点',
        'dbengine space and time retention': 'DBENGINE 存储空间与保留时长',
        'Netdata ACLK MQTT In-Flight QoS1 Window': 'ACLK MQTT 等待确认的 QoS 1 消息窗口',
        'Netdata ACLK MQTT Messages Dropped Without a PUBACK': 'ACLK MQTT 未收到发布确认而丢弃的消息',
        'Netdata ACLK PubACK Latency (Min/Avg/Max)': 'ACLK 发布确认延迟（最小 / 平均 / 最大）',
        'Netdata ACLK PubACK Latency In Seconds': 'ACLK 发布确认延迟（秒）',
        'Bytes read by the netdata statsd server': 'StatsD 读取的字节数',
        'Events processed by the netdata statsd server': 'StatsD 处理的事件',
        'Metrics in the netdata statsd database': 'StatsD 数据库指标数',
        'Network packets processed by the netdata statsd server': 'StatsD 处理的网络包',
        'Private metric charts created by the netdata statsd server': 'StatsD 创建的独立指标图表',
        'Read operations made by the netdata statsd server': 'StatsD 读取操作',
        'statsd server TCP connected sockets': 'StatsD 已连接的 TCP 套接字',
        'statsd server TCP connects and disconnects': 'StatsD TCP 连接与断开',
        'Useful metrics in the netdata statsd database': 'StatsD 数据库有效指标数',
        'Agent': '采集端', 'CPU usage': 'CPU 使用率', 'Memory Usage': '内存占用',
        'Network Traffic': '网络流量', 'Time-Series Queries': '时序查询',
        'Data Collection Samples': '采集样本', 'dbengine retention': '数据保留', 'Plugins': '插件',
        'Server': '服务器', 'Live:': '在线：', 'Stale:': '未更新：', 'Offline:': '离线：',
        'Address': '地址', 'Disk Read': '磁盘读取', 'Disk Write': '磁盘写入',
        'Net In': '网络接收', 'Net Out': '网络发送', 'Actions': '操作',
        'Default view': '默认视图', 'Create group': '创建分组', 'Edit groups': '编辑分组',
        'Group by:': '分组：', 'Group by': '分组方式', 'Node status': '节点状态',
        'Sort:': '排序：', 'Name A–Z': '名称升序', 'Name Z–A': '名称降序',
        'Table': '表格', 'Fleet Map': '节点分布图', 'Geo Map': '地理分布图',
        'Last updated:': '最后更新：', 'Last updated at:': '最后更新：', 'Live nodes': '在线节点',
        'Collapse': '收起', 'Expand': '展开', 'charts': '图表', 'per': '按',
        'Collapse charts': '收起图表', 'Expand charts': '展开图表',
        'Netdata API calls': 'Netdata API 调用', 'Netdata metrics cardinality': 'Netdata 指标基数',
        'Netdata streaming': 'Netdata 数据流', 'Topology': '拓扑', 'Streaming': '数据流',
        'Interface': '接口', 'Type': '类型', 'None': '无', 'UsedBy': '使用方',
        'PhState': '物理状态', 'OpState': '运行状态', 'Duplex': '双工模式', 'Speed': '速率',
        'In': '接收', 'Out': '发送', 'PktsIn': '接收包', 'PktsOut': '发送包',
        'DropsIn': '接收丢包', 'DropsOut': '发送丢包', 'Priority': '优先级',
        'Source': '来源', 'Message': '消息', 'Category': '分类', 'Facility': '日志类别',
        'timestamp': '时间', 'Timestamp': '时间', 'Function': '功能',
        'Select': '选择', 'Trend': '趋势', 'Node': '节点', 'Peak': '峰值', 'Avg': '平均',
        'Findings': '发现', 'Area / Context': '区域 / 上下文', 'Peak %': '峰值 %',
        'Avg %': '平均 %', 'Anomalous': '异常', 'No matching': '没有匹配的',
        'areas': '区域', 'dimensions': '维度', 'Volume': '总量',
        'Blast Radius Analysis': '影响范围分析', 'Ask AI': '询问 AI',
        'AI analysis is not available in this space': '当前空间无法使用 AI 分析',
        'Anomaly Analysis': '异常分析', 'Select at least one area': '请至少选择一个区域',
        'Find Changes': '查找变化', 'No anomaly data for this node': '此节点暂无异常数据',
        'Metrics went anomalous concurrently across the infrastructure. Alt+drag on the chart to highlight a period.':
            '多个指标同时出现异常。按住 Alt 并在图表上拖动可标出时间段。',
        'No exceptional events detected in available samples. Missing data is not treated as zero; this is not a health verdict.':
            '现有样本中未发现异常事件。缺失数据不会按零计算，此结果不能用于判定系统健康状态。',
        'This room has no active alerts, you are all good!': '当前分组暂无告警。',
        'Visit later or check your notifications': '请稍后查看或检查通知。', 'Alert': '告警',
        'Context': '上下文', 'Instance': '实例', 'Latest value': '最新值',
        'Updated at': '更新时间', 'Triggered value': '触发值', 'Triggered at': '触发时间',
        'Silencing': '静默', 'Filter...': '筛选…', 'Search or filter...': '搜索或筛选…',
        'Search or filter…': '搜索或筛选…', 'Search...': '搜索…', 'Search…': '搜索…',
        'Showing': '已显示', 'Loading...': '加载中…', 'Try again': '重试', 'Reload page': '重新加载页面',
        'Chart settings': '图表设置', 'Chart type': '图表类型', 'Reload data': '重新加载数据',
        'Display': '显示选项', 'Data': '数据选项', 'Circle': '环形图', 'Gauge': '仪表图',
        '← Display': '← 显示选项', '← Data': '← 数据选项', '← Actions': '← 操作',
        '← Chart type': '← 图表类型', 'X axis': '横轴', 'Y axis': '纵轴',
        'Automatic': '自动', 'Units and decimals': '单位与小数位数', 'Data points': '数据点',
        'Treat gaps as zero': '缺失值按零处理', 'Split by…': '按维度拆分…',
        'Reset chart settings': '重置图表设置', 'Timeseries': '时间序列', 'Stacked Bar': '堆叠条形图',
        'Multi Column': '分组柱状图', 'Heatmap': '热力图', 'Graphs': '图形',
        'Pie': '饼图', 'Value': '数值', 'Group boxes': '分组方块图',
        'Line': '折线图', 'Area': '面积图', 'Stacked': '堆叠图', 'Bar': '条形图',
        'Bars': '条形图', 'Legend': '图例', 'Dimensions': '维度', 'Labels': '标签',
        'Export': '导出', 'Copy': '复制', 'Copy link': '复制链接', 'Share': '分享',
        'Download CSV': '下载 CSV', 'Add to dashboard': '添加到仪表盘', 'Add to favourites': '添加到收藏',
        'Remove from favourites': '取消收藏', 'Favourites': '收藏夹', 'Zoom in': '放大',
        'Zoom out': '缩小', 'Reset zoom': '还原缩放', 'Auto': '自动', 'Custom': '自定义',
        'Average': '平均值', 'Latest': '最新值', 'Minimum': '最小值', 'Maximum': '最大值',
        'Something went wrong': '出现错误', 'Add Filter Field...': '添加筛选字段…',
        'Editing': '编辑中', 'Apply global filters': '应用全局筛选条件', 'Exit': '退出',
        'Based on your setup we recommend these templates to start with': '根据当前配置，推荐使用以下模板',
        'Executive Overview': '运行概览', 'NOC Operations': '运维监控', 'Support Overview': '故障排查概览',
        'Streaming Uptime': '数据流可用性', 'Connection state, uptime and stability for every streaming child': '查看各子节点的连接状态、在线时长和稳定性',
        'Fleet health at a glance: online %, healthy devices, alerts, and trends': '汇总设备在线率、健康状态、告警和变化趋势',
        'Live fleet monitor: status heatmap, connectivity streams, and the live alert feed': '实时查看设备状态热力图、连接情况和最新告警',
        'Device triage: find broken devices fast, by client, status, and recent alerts': '按客户、设备状态和近期告警快速定位故障设备',
        'or you can start building your own dashboard from scratch!': '也可以从空白仪表盘开始创建。',
        'Add chart': '添加图表', 'Browse templates': '浏览模板', 'Templates': '模板',
        'Tools': '工具', '— pick one to add a card': '选择工具添加卡片', 'Text': '文本',
        'Infra': '基础设施', 'Room': '节点分组', 'Status:': '状态：', 'Netdata Agent:': '采集端版本：',
        'Type:': '类型：', 'O/S version:': '系统版本：', 'Architecture:': '架构：',
        'Kernel:': '内核：', 'Memory:': '内存：', 'Hard disk size:': '磁盘容量：',
        'Timezone:': '时区：', 'View node info in': '查看节点信息', 'Connected': '已连接',
        'Disconnected': '已断开', 'Online': '在线', 'Offline': '离线',
        'In each bucket': '每个时间段', 'worst in bucket': '取最差状态', 'Contexts': '指标类别',
        'Current view': '当前视图', 'state signals discovered': '个状态信号', 'not OK now': '当前异常',
        'window OK': '时段可用率', 'drag to zoom · click to pin': '拖动缩放，单击固定',
        'Good': '正常', 'Degraded': '性能下降', 'Down': '不可用', 'Neutral': '中性', 'No data': '暂无数据',
        'Neutral is a known state excluded from the percentage. Time in a dimension we have no severity for counts as neutral and is excluded too.':
            '中性状态不计入可用率。未设置严重程度的指标也按中性状态处理。',
        'Review severities': '核对严重程度', 'Stop counting →': '不再计入 →',
        'All signals': '全部信号', 'click a group header to expand · ~ to fix semantics': '单击分组标题展开，使用 ~ 调整状态定义',
        'OK %': '可用率', 'Signal': '信号', 'Window': '时间范围', 'Loading signals…': '正在加载信号…',
        'Which contexts count as uptime?': '哪些指标计入可用率？', 'Window OK': '时段可用率',
        'Not OK now': '当前异常', 'Contexts counted': '已计入的指标类别', 'Contexts hidden': '已隐藏的指标类别',
        'Signals on the page': '本页信号数', 'set all': '批量设置', 'Counts': '计入统计',
        'Shown': '仅显示', 'Hidden': '隐藏', 'Apply netdata\'s suggestion': '采用 Netdata 的建议',
        'sort': '排序', 'impact on uptime': '对可用率的影响', 'Instances': '实例',
        'Uptime Δ': '可用率变化', 'Counts · Shown · Hidden': '计入统计 · 仅显示 · 隐藏',
        'set all in category': '批量设置此分类', 'suggests shown': '建议仅显示'
    }));

    // Dimension names are display labels only inside chart legends and summaries.
    const dimensions = new Map(Object.entries({
        load1: '1 分钟负载', load5: '5 分钟负载', load15: '15 分钟负载',
        user: '用户态', system: '内核态', softirq: '软中断', irq: '硬中断', iowait: 'I/O 等待',
        steal: '虚拟机被抢占', nice: '低优先级进程', guest: '客户机', guest_nice: '低优先级客户机',
        idle: '空闲', unsync: '未同步', clockerr: '时钟错误', state: '状态', offset: '偏差',
        entropy: '熵', uptime: '运行时间', running: '运行中', blocked: '阻塞', active: '活跃',
        free: '空闲', avail: '可用', available: '可用', used: '已用', cached: '缓存', buffers: '缓冲区',
        'reserved for root': '系统预留', reads: '读取', writes: '写入', discards: '丢弃', flushes: '刷盘',
        backlog: '积压', busy: '忙碌', utilization: '利用率', operations: '操作', svctm: '服务时间',
        in: '输入', out: '输出', received: '接收', sent: '发送', receive: '接收', transmit: '发送',
        inbound: '入站', outbound: '出站', multicast: '组播', frames: '帧', collisions: '冲突',
        carrier: '载波', speed: '速率', up: '已连接', down: '已断开', full: '全双工', half: '半双工',
        unknown: '未知', notpresent: '不存在', lowerlayerdown: '下层断开', testing: '测试中', dormant: '休眠',
        inuse: '使用中', switches: '切换', interrupts: '中断', started: '已启动', kills: '终止',
        min: '最小', max: '最大', avg: '平均', average: '平均', connections: '连接',
        new: '新建', inserted: '已插入', deleted: '已删除', delete_list: '删除列表', ignore: '忽略',
        invalid: '无效', drop: '丢弃', early_drop: '提前丢弃', insert_failed: '插入失败',
        icmp_error: 'ICMP 错误', created: '已创建', searched: '查找', restarted: '重新查找', found: '命中',
        minor: '次缺页', major: '主缺页', dirty: '脏页', writeback: '回写', reclaimable: '可回收',
        unreclaimable: '不可回收', inactive: '不活跃', slab: '内核对象缓存', kernelstack: '内核栈',
        pagetables: '页表', vmallocused: '虚拟内存分配', percpu: '每核内存', kreclaimable: '内核可回收',
        committed_as: '已提交内存', unevictable: '不可换出', mlocked: '锁定内存',
        'active(anon)': '活跃匿名页', 'inactive(anon)': '非活跃匿名页',
        'active(file)': '活跃文件页', 'inactive(file)': '非活跃文件页',
        inflate: '膨胀', deflate: '收缩', migrate: '迁移', anonymous: '匿名页', shmem: '共享内存',
        alloc: '分配', failed: '失败', success: '成功', fail: '失败', stall: '停顿', fallback: '回退',
        mapped: '已映射', split: '拆分', split_pmd: '拆分 PMD', split_deferred: '延迟拆分',
        swapout: '换出', ratio: '压缩比', percent: '百分比', original: '原始大小', savings: '已节省',
        compressed: '已压缩', metadata: '元数据', tier0: '第 0 层', tier1: '第 1 层', tier2: '第 2 层',
        space: '空间', time: '时间', clients: '客户端', requests: '请求', labels: '标签', other: '其他',
        queries: '查询', collection: '采集', functions: '功能', streaming: '数据流', workers: '工作线程',
        replication: '复制', health: '健康检查', 'health log': '健康日志', exporters: '导出器', backfill: '回填',
        'in flight': '待确认', 'receive maximum': '接收上限', 'timed out': '超时', instant: '即时',
        connected: '已连接', connects: '连接', disconnects: '断开', errors: '错误', charts: '图表',
        counters: '计数器', timers: '计时器', gauges: '仪表', meters: '计量器', sets: '集合',
        dictionaries: '字典', histograms: '直方图', strings: '字符串', slots: '槽位'
    }));

    // Only touch text nodes in UI controls, never HTML, log rows or input values.
    const ui = [
        'nav', 'header', 'button', '[role="button"]', '[role="tab"]', '[role="menuitem"]',
        '[role="option"]', 'h1', 'h2', 'h3', 'h4', 'th', '[data-testid="global-controls"]',
        '[data-testid="navTopbar-row"]', '[data-testid="section-tree"]',
        '[data-testid="modernTile-title"]', '[data-testid="chartHeaderStatus-title"]',
        '[data-testid="functionError"]', '[data-testid="collapsed-header"]', '[role="dialog"]',
        '[data-testid="sectionCommand-trail"]', '[data-testid="modernFooter-actions"]',
        '[data-testid="modernGauge-delta"]', '[data-testid="sidebar-icon-item"]',
        '[data-testid="modernTileMenu"]', '[data-testid^="chartMore-"]', '[data-testid="chartFilters"]',
        '[data-testid^="uptime-"]', '[data-testid="nodeInfoDrawer"]', '[data-testid="dashboardHeader"]',
        '[data-testid="dashboardBlankSlate"]', '[data-testid^="dashboardBuilder"]',
        '[data-testid="functionsHeader"]', '[data-testid="functionsTableEmptyState"]',
        '[data-testid="tooltip-box"]', '[data-testid="workspace-top-row"]',
        '[data-testid^="anomalies2-"]', '[data-testid="netdata-table-header-cell-label-container"]',
        '[data-testid="function-filter"]', '[data-testid^="filterNodes-"]',
        '[data-testid^="nodes-"]', '[data-testid^="datePicker-"]', '[data-testid^="timePeriod"]',
        '[data-testid^="functionsChart"]', '[data-testid^="tableGroupBy"]',
        '[data-testid^="chart-sub-menu-container-"]'
    ].join(',');
    const periods = { s: '秒', second: '秒', min: '分钟', minute: '分钟', hour: '小时', day: '天', month: '个月', year: '年' };
    const filters = new Map(Object.entries({
        selected: '已选', the: '', 'each as': '聚合方式：', of: '/', node: '个节点', nodes: '个节点',
        system: '个系统', systems: '个系统', labels: '个标签', label: '个标签',
        dimensions: '个维度', dimension: '个维度', contexts: '个上下文', instances: '个实例',
        'SUM()': '求和', 'AVG()': '平均值', 'MIN()': '最小值', 'MAX()': '最大值'
    }));
    const aggregations = { average: '平均值', latest: '最新值', max: '最大值', min: '最小值', sum: '总和' };
    function phrase(key) {
        if (labels.has(key)) return labels.get(key);
        if (/^\d+\/\d+ available$/.test(key)) return '可用：' + key.split(' ')[0];
        let m = /^(Last |in |no change in )?(\d+) (s|min|hour|day|month|year)s?( · follows now)?$/.exec(key);
        if (m) {
            const range = m[2] + ' ' + periods[m[3]];
            if (m[1] === 'no change in ') return range + '内无变化';
            if (m[1] === 'in ') return '（近 ' + range + '）';
            return (m[1] ? '最近 ' : '') + range + (m[4] ? ' · 跟随当前时间' : '');
        }
        m = /^per (\d+) (s|min|hour|day)s? (average|latest|max|min|sum)$/.exec(key);
        if (m) return m[1] + ' ' + m[2] + ' ' + aggregations[m[3]];
        m = /^Latest (.+)$/.exec(key);
        if (m) return '最新：' + m[1];
        m = /^of (\d+) charts?$/.exec(key);
        if (m) return '张，共 ' + m[1] + ' 张图表';
        m = /^(\d+) results?(\)?)$/.exec(key);
        if (m) return m[1] + ' 条结果' + m[2];
        m = /^Total Servers: (\d+)$/.exec(key);
        if (m) return '服务器总数：' + m[1];
        m = /^Findings · (\d+)$/.exec(key);
        if (m) return '发现 · ' + m[1];
        m = /^(\d+(?: \/ \d+)?) (nodes?|contexts?)$/.exec(key);
        if (m) return m[1] + (m[2].startsWith('node') ? ' 个节点' : ' 个上下文');
        m = /^(Nodes|Areas): (\d+) (?:contexts )?selected \/ (\d+)$/.exec(key);
        if (m) return (m[1] === 'Nodes' ? '节点' : '区域') + '：已选 ' + m[2] + ' / ' + m[3];
        m = /^IPv6 (TCP|UDP|UDPLITE|FRAG|RAW) Sockets$/.exec(key);
        if (m) return 'IPv6 ' + m[1] + ' 套接字';
        m = /^Add (.+) to your favourites$/.exec(key);
        if (m) return '收藏' + (labels.get(m[1]) || m[1]);
        if (key.includes(' ›')) {
            const parts = key.split(' ›').map(x => x.trim());
            if (parts.some(x => labels.has(x))) return parts.map(x => labels.get(x) || x).join(' › ').trim();
        }
    }

    function members(key) {
        const extra = / and (\d+) more$/.exec(key);
        const names = (extra ? key.slice(0, extra.index) : key).split(/, | and /);
        const translated = names.map(name => dimensions.get(name.toLowerCase()) || name);
        return translated.join('、') + (extra ? '，另有 ' + extra[1] + ' 项' : '');
    }

    const protectedContent = [
        'script', 'style', 'textarea', 'pre', 'code', 'tbody', '[contenteditable]',
        '[role="row"]', '[role="log"]', '[data-testid="cell-value"]',
        '[data-testid="recentLabel"]', '[data-testid="navTopbar-nodeChip"]',
        '[data-testid="sidebar-space-name"]', '[data-testid*="hostname"]', '[data-testid*="logRow"]'
    ].join(',');
    function translate(node) {
        const raw = node.data;
        if (raw.length > 380 || !/[a-z]/i.test(raw)) return;
        const key = raw.trim();
        const el = node.parentElement;
        if (!el) return;
        const id = el.dataset.testid;
        let value;
        if (/^upcoming webinar$/i.test(key)) {
            const banner = el.closest('[data-testid="header-banner"]');
            if (banner) banner.style.display = 'none';
            return;
        }
        if (key === 'Uptime' && el.closest('[data-testid="viewPicker-uptime"],[data-testid="navTopbar-breadcrumbPath"]')) {
            value = '可用性';
        } else if (key.startsWith('Netdata discovered ') && el.closest('[data-testid^="uptime-"]')) {
            const count = /^Netdata discovered (\d+) up\/down contexts/.exec(key);
            if (count) value = '共检测到 ' + count[1] + ' 类在线状态指标。默认全部计入可用率，因此单个接口频繁断开也会影响整体统计。取消计入不会停止采集，也不会删除历史记录。';
        } else if (key.includes('counted contexts in view have unverified severity') && el.closest('[data-testid^="uptime-"]')) {
            value = key.replace(/^(\d+) counted contexts in view have unverified severity — /, '当前有 $1 类指标尚未核实严重程度：')
                .replace('. Their colours and percentages are guesses.', '。颜色和百分比仅供参考。');
        } else if (filters.has(key) && el.closest('[data-testid="chartFilters"]')) {
            value = filters.get(key);
        } else if (/^every [0-9]/.test(key) && el.closest('[data-testid="chartFilters"]')) {
            value = key.replace('every ', '每 ');
        } else if (el.parentElement?.dataset.testid === 'functionsHeader-title') {
            const m = /^(network-interfaces|block-devices|mount-points|logread logs) on (.+)$/.exec(key);
            value = m ? ({ 'network-interfaces': '网络接口', 'block-devices': '块设备',
                'mount-points': '挂载点', 'logread logs': '系统日志' })[m[1]] + ' · ' + m[2] : phrase(key);
        } else if (id === 'chartScope-members') value = members(key);
        else if (id === 'timePeriodDropdown-buttonLabel') value = periods[key.replace(/s$/, '')];
        else if (key === 'Last' && el.closest('[data-testid^="datePicker-"]')) value = '最近';
        else if (id === 'chartScope-time') value = phrase(key);
        else if (el.parentElement?.dataset.testid === 'chartScopeLine') {
            if (key === 'on') value = '· 节点：';
        } else if (el.closest('[data-testid="modernLegend-row"]')) {
            if (el.closest('td:first-child')) value = dimensions.get(key.toLowerCase());
        } else {
            value = phrase(key);
            if (!value && key === 'local' && el.closest('[data-testid="navTopbar-roomChip"]')) value = '本地';
            if (!value || el.closest(protectedContent)) return;
            if (!el.closest(ui) && !['Correlations', 'Visit later or check your notifications', 'Last updated at:'].includes(key)
                && !(el.closest('[data-testid="fnPage"]') && ['Collapse', 'Expand', 'charts'].includes(key))) return;
            if (key === 'Live') {
                if (el.closest('[data-testid="playPause-button"]')) value = '监控中';
                else if (el.closest('nav')) value = '实时监控';
            }
        }
        if (value != null && value !== key) node.data = raw.replace(key, value);
    }
    function translateAttributes(el) {
        for (const attr of ['placeholder', 'title', 'aria-label']) {
            const key = el.getAttribute(attr);
            if (!key || key.length > 120 || !/[a-z]/i.test(key)) continue;
            const value = phrase(key);
            if (value && value !== key && !el.closest(protectedContent)) el.setAttribute(attr, value);
        }
    }
    function scan(root) {
        if (root.nodeType === Node.TEXT_NODE) return translate(root);
        if (root.nodeType !== Node.ELEMENT_NODE) return;
        const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) translate(walker.currentNode);
        translateAttributes(root);
        root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(translateAttributes);
    }
    const observer = new MutationObserver(records => {
        for (const record of records) {
            if (record.type === 'characterData') translate(record.target);
            else if (record.type === 'attributes') translateAttributes(record.target);
            else record.addedNodes.forEach(scan);
        }
    });
    function attach(doc) {
        observer.disconnect();
        if (!doc?.body || !doc.location.pathname.startsWith('/v3/')) return;
        if (location.pathname === '/netdata-zh.html' && !doc.getElementById('openwrt-zh-layout')) {
            const style = doc.createElement('link');
            style.id = 'openwrt-zh-layout';
            style.rel = 'stylesheet';
            style.href = '/netdata-zh.css?v=0.4.0';
            doc.head.appendChild(style);
        }
        scan(doc.body);
        observer.observe(doc.body, { childList: true, subtree: true, characterData: true,
            attributeFilter: ['placeholder', 'title', 'aria-label'] });
    }
    if (location.pathname === '/netdata-zh.html') {
        const panel = document.getElementById('netdata-v3');
        panel.addEventListener('load', () => attach(panel.contentDocument));
        attach(panel.contentDocument);
    } else {
        attach(document);
    }
})();
