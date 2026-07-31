// Jeffy: translation dictionary. Keys are grouped by page/section so it's
// easy to find where a string is used. Add new keys here first, then tag
// the matching element in HTML with data-i18n="section.key".
const TRANSLATIONS = {
    en: {
        nav: {
            home: "Hawker Hub",
            login: "Login",
            vendorLogin: "Vendor Login",
            orderHistory: "Order History",
            favourites: "♥ Favourites",
            cart: "Cart",
            feedback: "Feedback",
            backToMain: "← Back to Main Page"
        },
        main: {
            browseTitle: "Browse Hawker Centres",
            browseSubtitle: "Select a hawker centre to explore food stalls and order",
            foodStalls: "Food Stalls",
            browseStalls: "BROWSE STALLS",
            aboutTitle: "About the web application",
            aboutText: "This web application is a Singapore Hawker Centre Management System designed to support customers, stall owners, operators, and NEA officers through a single digital platform.",
            footerTerms: "Terms and services"
        },
        cart: {
            title: "Your Cart",
            subtotal: "Subtotal",
            discount: "Promo Discount",
            total: "Total",
            checkout: "Proceed to Checkout",
            empty: "Your cart is empty",
            continueShopping: "Continue Shopping"
        },
        orderHistory: {
            title: "Order History",
            hawkerCentre: "Hawker Centre",
            status: "Status",
            filterAll: "All",
            statusPending: "Pending",
            statusPreparing: "Preparing",
            statusReady: "Ready",
            statusCompleted: "Completed",
            statusCancelled: "Cancelled",
            sortBy: "Sort by",
            sortNewest: "Newest",
            sortOldest: "Oldest"
        },
        feedback: {
            title: "Feedback",
            formTitle: "Leave Feedback",
            formSubtitle: "Rate a dish and let the stall know what you think",
            hawkerCentre: "Hawker Centre",
            stall: "Stall",
            dish: "Dish",
            rating: "Rating",
            yourName: "Your Name",
            comment: "Comment",
            submit: "Submit Feedback",
            recentTitle: "Recent Feedback",
            selectDishPrompt: "Select a dish above to see its feedback.",
            stallFormTitle: "Leave Stall Feedback or a Complaint",
            stallFormSubtitle: "General feedback about the stall - separate from the dish review above",
            category: "Category",
            selectCategory: "Select a category",
            categoryFeedback: "Feedback",
            categoryComplaint: "Complaint",
            message: "Message"
        },
        favourites: {
            title: "♥ My Favourites",
            empty: "No favourites yet - tap the heart on any dish to save it here.",
            viewStall: "View Stall",
            remove: "Remove"
        },
        auth: {
            vendorNav: "Vendor Log-in",
            patronNav: "Patron Log-in",
            patronRole: "Patron",
            vendorRole: "Vendor",
            signIn: "Sign In",
            emailPlaceholder: "Email",
            passwordPlaceholder: "Password",
            next: "Next",
            forgotEmail: "Forgot Email?",
            forgotPassword: "Forgot Password?",
            notRegistered: "Not Registered?",
            continueAsGuest: "Continue as Guest",
            or: "Or",
            createAccount: "Create Account"
        },
        accountCreate: {
            title: "Create Your Account",
            userIdPlaceholder: "UserID",
            dob: "Date of birth",
            day: "Day",
            month: "Month",
            year: "Year",
            passwordTitle: "You'll need a password",
            passwordHint: "Make sure it's 8 characters or more",
            signUp: "Sign Up"
        },
        accountDetails: {
            title: "Account Details",
            phone: "Phone",
            phonePlaceholder: "+65...",
            avatarUrl: "Avatar URL (optional)",
            avatarPlaceholder: "https://...",
            saveChanges: "Save Changes",
            logout: "Logout"
        },
        forgotUser: {
            title: "Find Your Account",
            flavorText: "Enter your Email or Phone associated with your account instead of your UserID to confirm your identity",
            back: "Back"
        },
        forgotPass: {
            flavorText: "Enter your Email or UserID associated with your account to change your password",
            credPlaceholder: "Email or UserID"
        },
        footer: {
            copyright: "HawkerHub 2026",
            terms: "Terms and services"
        },
        editOrder: {
            title: "Edit Order",
            backToOrderHistory: "← Back to Order History",
            loading: "Loading order..."
        },
        selectStall: {
            searchPlaceholder: "Search for stall name...",
            loadingStalls: "Loading stalls..."
        },
        foodItem: {
            backToStalls: "← Back to Stalls",
            favorite: "Favorite",
            menuItems: "Menu Items",
            addedToCart: "✓ Item added to cart!"
        },
        payment: {
            title: "Payment Method",
            fullName: "Full Name",
            email: "Email Address",
            confirm: "Confirm",
            back: "← Back",
            orderSummary: "Order Summary",
            cardTitle: "Card Payment",
            cardSubtitle: "Enter your card details",
            cardholderName: "Cardholder Name",
            cardNumber: "Card Number",
            expiryDate: "Expiry Date",
            cvv: "CVV",
            billingAddress: "Billing Address",
            billingPlaceholder: "Enter your billing address",
            completePayment: "Complete Payment",
            paynowTitle: "PayNow",
            paynowSubtitle: "Complete your payment via PayNow",
            paynowScanInfo: "Scan the QR code with your banking app or enter your details below",
            qrCode: "QR Code",
            qrScanText: "Scan with your mobile banking app",
            or: "OR",
            payNowIdLabel: "PayNow Mobile/UEN/VPA",
            payNowIdPlaceholder: "Enter your PayNow ID",
            confirmPaynow: "Confirm PayNow Payment",
            cashTitle: "Cash Payment",
            cashSubtitle: "Pay with cash on delivery",
            cashInfo: "Please prepare exact amount for faster transaction",
            specialInstructions: "Special Instructions (Optional)",
            specialInstructionsPlaceholder: "Any special delivery instructions?",
            exactAmountNotice: "⚠️ Please prepare exact amount:",
            confirmCash: "Confirm Cash Payment",
            applePayTitle: "Apple Pay",
            applePaySubtitle: "Complete your payment with Apple Pay",
            applePayInfo: "Touch ID or Face ID will be required to complete this payment",
            serviceFee: "Service Fee",
            payWithApplePay: "Pay with Apple Pay"
        },
        paymentSuccess: {
            title: "Payment Successful!",
            subtitle: "Thank you for your purchase",
            orderDetails: "Order Details",
            orderNumber: "Order Number",
            dateTime: "Date & Time",
            email: "Email",
            paymentSummary: "Payment Summary",
            totalPaid: "Total Paid",
            orderStatus: "Order Status",
            estimatedReady: "Estimated Ready",
            timeRemaining: "Time Remaining",
            confirmationEmailNotice: "📧 A confirmation email has been sent to your email address.",
            processingNotice: "📦 Your order will be processed within 24 hours.",
            printReceipt: "🖨️ Print Receipt",
            backToHome: "🏠 Back to Home"
        },
        vendorNav: {
            home: "Home",
            menu: "Menu",
            promotions: "Promotions",
            orders: "Orders",
            dashboard: "Dashboard",
            hygiene: "Hygiene",
            feedback: "Feedback",
            rental: "Rental"
        },
        vendorHome: {
            stallOverview: "Stall Overview",
            information: "Information",
            todaysSales: "Today's Sales",
            view: "View",
            ordersTaken: "🛒 Number of orders taken:",
            revenueGenerated: "💰 Revenue generated:",
            viewMore: "View More",
            back: "Back"
        },
        vendorOrders: {
            title: "Active Orders"
        },
        vendorRental: {
            title: "Rental Agreements"
        },
        vendorHygiene: {
            title: "Inspection"
        },
        vendorFeedback: {
            averageRating: "Average Rating",
            feedbackReceived: "Feedback Received",
            complaintsReceived: "Complaints Received",
            awaitingReply: "Awaiting Reply",
            menuItemReviews: "Menu Item Reviews",
            averageDishRating: "Average Dish Rating (out of 4,",
            reviews: "review(s))"
        }
    },
    zh: {
        nav: {
            home: "小贩中心",
            login: "登录",
            vendorLogin: "商家登录",
            orderHistory: "订单记录",
            favourites: "♥ 收藏",
            cart: "购物车",
            feedback: "反馈",
            backToMain: "← 返回主页"
        },
        main: {
            browseTitle: "浏览小贩中心",
            browseSubtitle: "选择一个小贩中心，探索美食摊位并下单",
            foodStalls: "个美食摊位",
            browseStalls: "浏览摊位",
            aboutTitle: "关于本应用",
            aboutText: "本应用是一个新加坡小贩中心管理系统，通过统一的数字平台为顾客、摊主、营运商和 NEA 官员提供支持。",
            footerTerms: "条款与服务"
        },
        cart: {
            title: "购物车",
            subtotal: "小计",
            discount: "优惠折扣",
            total: "总计",
            checkout: "前往结账",
            empty: "购物车是空的",
            continueShopping: "继续购物"
        },
        orderHistory: {
            title: "订单记录",
            hawkerCentre: "小贩中心",
            status: "状态",
            filterAll: "全部",
            statusPending: "待处理",
            statusPreparing: "准备中",
            statusReady: "已就绪",
            statusCompleted: "已完成",
            statusCancelled: "已取消",
            sortBy: "排序方式",
            sortNewest: "最新",
            sortOldest: "最旧"
        },
        feedback: {
            title: "反馈",
            formTitle: "留下反馈",
            formSubtitle: "为菜品评分，让摊主知道你的想法",
            hawkerCentre: "小贩中心",
            stall: "摊位",
            dish: "菜品",
            rating: "评分",
            yourName: "您的姓名",
            comment: "评论",
            submit: "提交反馈",
            recentTitle: "最新反馈",
            selectDishPrompt: "请选择上方的菜品以查看反馈。",
            stallFormTitle: "留下摊位反馈或投诉",
            stallFormSubtitle: "关于摊位的总体反馈 - 与上方的菜品评价分开",
            category: "类别",
            selectCategory: "选择类别",
            categoryFeedback: "反馈",
            categoryComplaint: "投诉",
            message: "留言"
        },
        favourites: {
            title: "♥ 我的收藏",
            empty: "还没有收藏 - 点击菜品上的爱心即可保存。",
            viewStall: "查看摊位",
            remove: "移除"
        },
        auth: {
            vendorNav: "商家登录",
            patronNav: "顾客登录",
            patronRole: "顾客",
            vendorRole: "商家",
            signIn: "登录",
            emailPlaceholder: "电子邮件",
            passwordPlaceholder: "密码",
            next: "下一步",
            forgotEmail: "忘记电子邮件？",
            forgotPassword: "忘记密码？",
            notRegistered: "尚未注册？",
            continueAsGuest: "以访客身份继续",
            or: "或",
            createAccount: "创建账户"
        },
        accountCreate: {
            title: "创建您的账户",
            userIdPlaceholder: "用户ID",
            dob: "出生日期",
            day: "日",
            month: "月",
            year: "年",
            passwordTitle: "您需要设置密码",
            passwordHint: "请确保密码至少为8个字符",
            signUp: "注册"
        },
        accountDetails: {
            title: "账户详情",
            phone: "电话号码",
            phonePlaceholder: "+65...",
            avatarUrl: "头像链接（可选）",
            avatarPlaceholder: "https://...",
            saveChanges: "保存更改",
            logout: "登出"
        },
        forgotUser: {
            title: "查找您的账户",
            flavorText: "请输入与您账户关联的电子邮件或电话号码（而非用户ID）以确认身份",
            back: "返回"
        },
        forgotPass: {
            flavorText: "请输入与您账户关联的电子邮件或用户ID以更改密码",
            credPlaceholder: "电子邮件或用户ID"
        },
        footer: {
            copyright: "HawkerHub 2026",
            terms: "条款与服务"
        },
        editOrder: {
            title: "编辑订单",
            backToOrderHistory: "← 返回订单记录",
            loading: "正在加载订单..."
        },
        selectStall: {
            searchPlaceholder: "搜索摊位名称...",
            loadingStalls: "正在加载摊位..."
        },
        foodItem: {
            backToStalls: "← 返回摊位列表",
            favorite: "收藏",
            menuItems: "菜单项目",
            addedToCart: "✓ 商品已加入购物车！"
        },
        payment: {
            title: "付款方式",
            fullName: "全名",
            email: "电子邮件地址",
            confirm: "确认",
            back: "← 返回",
            orderSummary: "订单摘要",
            cardTitle: "银行卡付款",
            cardSubtitle: "请输入您的卡片详情",
            cardholderName: "持卡人姓名",
            cardNumber: "卡号",
            expiryDate: "有效期",
            cvv: "安全码",
            billingAddress: "账单地址",
            billingPlaceholder: "请输入您的账单地址",
            completePayment: "完成付款",
            paynowTitle: "PayNow",
            paynowSubtitle: "通过 PayNow 完成付款",
            paynowScanInfo: "使用您的银行应用扫描二维码，或在下方输入您的详情",
            qrCode: "二维码",
            qrScanText: "使用您的手机银行应用扫描",
            or: "或",
            payNowIdLabel: "PayNow 手机号/UEN/VPA",
            payNowIdPlaceholder: "请输入您的 PayNow ID",
            confirmPaynow: "确认 PayNow 付款",
            cashTitle: "现金付款",
            cashSubtitle: "货到付款",
            cashInfo: "请准备准确金额以加快交易速度",
            specialInstructions: "特别说明（可选）",
            specialInstructionsPlaceholder: "有任何特别的送货说明吗？",
            exactAmountNotice: "⚠️ 请准备准确金额：",
            confirmCash: "确认现金付款",
            applePayTitle: "Apple Pay",
            applePaySubtitle: "使用 Apple Pay 完成付款",
            applePayInfo: "完成此付款需要触控 ID 或面容 ID",
            serviceFee: "服务费",
            payWithApplePay: "使用 Apple Pay 付款"
        },
        paymentSuccess: {
            title: "付款成功！",
            subtitle: "感谢您的购买",
            orderDetails: "订单详情",
            orderNumber: "订单编号",
            dateTime: "日期和时间",
            email: "电子邮件",
            paymentSummary: "付款摘要",
            totalPaid: "支付总额",
            orderStatus: "订单状态",
            estimatedReady: "预计完成时间",
            timeRemaining: "剩余时间",
            confirmationEmailNotice: "📧 确认邮件已发送至您的电子邮箱。",
            processingNotice: "📦 您的订单将在24小时内处理。",
            printReceipt: "🖨️ 打印收据",
            backToHome: "🏠 返回主页"
        },
        vendorNav: {
            home: "首页",
            menu: "菜单",
            promotions: "促销",
            orders: "订单",
            dashboard: "仪表板",
            hygiene: "卫生",
            feedback: "反馈",
            rental: "租赁"
        },
        vendorHome: {
            stallOverview: "摊位概览",
            information: "信息",
            todaysSales: "今日销售",
            view: "查看",
            ordersTaken: "🛒 已接订单数：",
            revenueGenerated: "💰 已产生收入：",
            viewMore: "查看更多",
            back: "返回"
        },
        vendorOrders: {
            title: "进行中的订单"
        },
        vendorRental: {
            title: "租赁协议"
        },
        vendorHygiene: {
            title: "检查"
        },
        vendorFeedback: {
            averageRating: "平均评分",
            feedbackReceived: "收到的反馈",
            complaintsReceived: "收到的投诉",
            awaitingReply: "待回复",
            menuItemReviews: "菜品评价",
            averageDishRating: "平均菜品评分（满分4分，",
            reviews: "条评价）"
        }
    },
    ms: {
        nav: {
            home: "Hawker Hub",
            login: "Log Masuk",
            vendorLogin: "Log Masuk Penjual",
            orderHistory: "Sejarah Pesanan",
            favourites: "♥ Kegemaran",
            cart: "Troli",
            feedback: "Maklum Balas",
            backToMain: "← Kembali ke Halaman Utama"
        },
        main: {
            browseTitle: "Layari Pusat Penjaja",
            browseSubtitle: "Pilih pusat penjaja untuk meneroka gerai makanan dan membuat pesanan",
            foodStalls: "Gerai Makanan",
            browseStalls: "LAYARI GERAI",
            aboutTitle: "Tentang aplikasi web ini",
            aboutText: "Aplikasi web ini ialah Sistem Pengurusan Pusat Penjaja Singapura yang direka untuk menyokong pelanggan, pemilik gerai, pengendali, dan pegawai NEA melalui satu platform digital.",
            footerTerms: "Terma dan perkhidmatan"
        },
        cart: {
            title: "Troli Anda",
            subtotal: "Jumlah Kecil",
            discount: "Diskaun Promosi",
            total: "Jumlah",
            checkout: "Teruskan ke Pembayaran",
            empty: "Troli anda kosong",
            continueShopping: "Teruskan Membeli-belah"
        },
        orderHistory: {
            title: "Sejarah Pesanan",
            hawkerCentre: "Pusat Penjaja",
            status: "Status",
            filterAll: "Semua",
            statusPending: "Menunggu",
            statusPreparing: "Sedang Disediakan",
            statusReady: "Sedia",
            statusCompleted: "Selesai",
            statusCancelled: "Dibatalkan",
            sortBy: "Susun mengikut",
            sortNewest: "Terbaharu",
            sortOldest: "Terlama"
        },
        feedback: {
            title: "Maklum Balas",
            formTitle: "Beri Maklum Balas",
            formSubtitle: "Nilai satu hidangan dan beritahu gerai pendapat anda",
            hawkerCentre: "Pusat Penjaja",
            stall: "Gerai",
            dish: "Hidangan",
            rating: "Penilaian",
            yourName: "Nama Anda",
            comment: "Komen",
            submit: "Hantar Maklum Balas",
            recentTitle: "Maklum Balas Terkini",
            selectDishPrompt: "Pilih hidangan di atas untuk melihat maklum balasnya.",
            stallFormTitle: "Beri Maklum Balas atau Aduan Gerai",
            stallFormSubtitle: "Maklum balas umum tentang gerai - berasingan daripada ulasan hidangan di atas",
            category: "Kategori",
            selectCategory: "Pilih kategori",
            categoryFeedback: "Maklum Balas",
            categoryComplaint: "Aduan",
            message: "Mesej"
        },
        favourites: {
            title: "♥ Kegemaran Saya",
            empty: "Belum ada kegemaran - ketik ikon hati pada mana-mana hidangan untuk simpan di sini.",
            viewStall: "Lihat Gerai",
            remove: "Buang"
        },
        auth: {
            vendorNav: "Log Masuk Gerai",
            patronNav: "Log Masuk Pelanggan",
            patronRole: "Pelanggan",
            vendorRole: "Gerai",
            signIn: "Log Masuk",
            emailPlaceholder: "E-mel",
            passwordPlaceholder: "Kata Laluan",
            next: "Seterusnya",
            forgotEmail: "Lupa E-mel?",
            forgotPassword: "Lupa Kata Laluan?",
            notRegistered: "Belum Berdaftar?",
            continueAsGuest: "Teruskan sebagai Tetamu",
            or: "Atau",
            createAccount: "Cipta Akaun"
        },
        accountCreate: {
            title: "Cipta Akaun Anda",
            userIdPlaceholder: "ID Pengguna",
            dob: "Tarikh Lahir",
            day: "Hari",
            month: "Bulan",
            year: "Tahun",
            passwordTitle: "Anda memerlukan kata laluan",
            passwordHint: "Pastikan sekurang-kurangnya 8 aksara",
            signUp: "Daftar"
        },
        accountDetails: {
            title: "Butiran Akaun",
            phone: "Telefon",
            phonePlaceholder: "+65...",
            avatarUrl: "URL Avatar (pilihan)",
            avatarPlaceholder: "https://...",
            saveChanges: "Simpan Perubahan",
            logout: "Log Keluar"
        },
        forgotUser: {
            title: "Cari Akaun Anda",
            flavorText: "Masukkan E-mel atau Telefon yang berkaitan dengan akaun anda, bukan ID Pengguna, untuk mengesahkan identiti anda",
            back: "Kembali"
        },
        forgotPass: {
            flavorText: "Masukkan E-mel atau ID Pengguna yang berkaitan dengan akaun anda untuk menukar kata laluan",
            credPlaceholder: "E-mel atau ID Pengguna"
        },
        footer: {
            copyright: "HawkerHub 2026",
            terms: "Terma dan perkhidmatan"
        },
        editOrder: {
            title: "Edit Pesanan",
            backToOrderHistory: "← Kembali ke Sejarah Pesanan",
            loading: "Memuatkan pesanan..."
        },
        selectStall: {
            searchPlaceholder: "Cari nama gerai...",
            loadingStalls: "Memuatkan gerai..."
        },
        foodItem: {
            backToStalls: "← Kembali ke Gerai",
            favorite: "Kegemaran",
            menuItems: "Item Menu",
            addedToCart: "✓ Item ditambah ke troli!"
        },
        payment: {
            title: "Kaedah Pembayaran",
            fullName: "Nama Penuh",
            email: "Alamat E-mel",
            confirm: "Sahkan",
            back: "← Kembali",
            orderSummary: "Ringkasan Pesanan",
            cardTitle: "Pembayaran Kad",
            cardSubtitle: "Masukkan butiran kad anda",
            cardholderName: "Nama Pemegang Kad",
            cardNumber: "Nombor Kad",
            expiryDate: "Tarikh Luput",
            cvv: "CVV",
            billingAddress: "Alamat Bil",
            billingPlaceholder: "Masukkan alamat bil anda",
            completePayment: "Lengkapkan Pembayaran",
            paynowTitle: "PayNow",
            paynowSubtitle: "Lengkapkan pembayaran anda melalui PayNow",
            paynowScanInfo: "Imbas kod QR dengan aplikasi perbankan anda atau masukkan butiran anda di bawah",
            qrCode: "Kod QR",
            qrScanText: "Imbas dengan aplikasi perbankan mudah alih anda",
            or: "ATAU",
            payNowIdLabel: "PayNow Mudah Alih/UEN/VPA",
            payNowIdPlaceholder: "Masukkan ID PayNow anda",
            confirmPaynow: "Sahkan Pembayaran PayNow",
            cashTitle: "Pembayaran Tunai",
            cashSubtitle: "Bayar secara tunai semasa penghantaran",
            cashInfo: "Sila sediakan jumlah tepat untuk transaksi yang lebih pantas",
            specialInstructions: "Arahan Khas (Pilihan)",
            specialInstructionsPlaceholder: "Ada arahan penghantaran khas?",
            exactAmountNotice: "⚠️ Sila sediakan jumlah tepat:",
            confirmCash: "Sahkan Pembayaran Tunai",
            applePayTitle: "Apple Pay",
            applePaySubtitle: "Lengkapkan pembayaran anda dengan Apple Pay",
            applePayInfo: "Touch ID atau Face ID diperlukan untuk melengkapkan pembayaran ini",
            serviceFee: "Yuran Perkhidmatan",
            payWithApplePay: "Bayar dengan Apple Pay"
        },
        paymentSuccess: {
            title: "Pembayaran Berjaya!",
            subtitle: "Terima kasih atas pembelian anda",
            orderDetails: "Butiran Pesanan",
            orderNumber: "Nombor Pesanan",
            dateTime: "Tarikh & Masa",
            email: "E-mel",
            paymentSummary: "Ringkasan Pembayaran",
            totalPaid: "Jumlah Dibayar",
            orderStatus: "Status Pesanan",
            estimatedReady: "Anggaran Siap",
            timeRemaining: "Masa Berbaki",
            confirmationEmailNotice: "📧 E-mel pengesahan telah dihantar ke alamat e-mel anda.",
            processingNotice: "📦 Pesanan anda akan diproses dalam masa 24 jam.",
            printReceipt: "🖨️ Cetak Resit",
            backToHome: "🏠 Kembali ke Laman Utama"
        },
        vendorNav: {
            home: "Utama",
            menu: "Menu",
            promotions: "Promosi",
            orders: "Pesanan",
            dashboard: "Papan Pemuka",
            hygiene: "Kebersihan",
            feedback: "Maklum Balas",
            rental: "Sewa"
        },
        vendorHome: {
            stallOverview: "Gambaran Keseluruhan Gerai",
            information: "Maklumat",
            todaysSales: "Jualan Hari Ini",
            view: "Lihat",
            ordersTaken: "🛒 Bilangan pesanan diterima:",
            revenueGenerated: "💰 Hasil dijana:",
            viewMore: "Lihat Lagi",
            back: "Kembali"
        },
        vendorOrders: {
            title: "Pesanan Aktif"
        },
        vendorRental: {
            title: "Perjanjian Sewa"
        },
        vendorHygiene: {
            title: "Pemeriksaan"
        },
        vendorFeedback: {
            averageRating: "Penilaian Purata",
            feedbackReceived: "Maklum Balas Diterima",
            complaintsReceived: "Aduan Diterima",
            awaitingReply: "Menunggu Balasan",
            menuItemReviews: "Ulasan Item Menu",
            averageDishRating: "Penilaian Purata Hidangan (daripada 4,",
            reviews: "ulasan)"
        }
    },
    es: {
        nav: {
            home: "Hawker Hub",
            login: "Iniciar sesión",
            vendorLogin: "Acceso de vendedor",
            orderHistory: "Historial de pedidos",
            favourites: "♥ Favoritos",
            cart: "Carrito",
            feedback: "Comentarios",
            backToMain: "← Volver a la página principal"
        },
        main: {
            browseTitle: "Explorar centros de comida",
            browseSubtitle: "Elige un centro de comida para explorar los puestos y hacer un pedido",
            foodStalls: "puestos de comida",
            browseStalls: "VER PUESTOS",
            aboutTitle: "Sobre esta aplicación web",
            aboutText: "Esta aplicación web es un sistema de gestión de centros de comida de Singapur, diseñado para dar soporte a clientes, dueños de puestos, operadores y funcionarios de la NEA a través de una sola plataforma digital.",
            footerTerms: "Términos y servicios"
        },
        cart: {
            title: "Tu carrito",
            subtotal: "Subtotal",
            discount: "Descuento promocional",
            total: "Total",
            checkout: "Continuar al pago",
            empty: "Tu carrito está vacío",
            continueShopping: "Continuar comprando"
        },
        orderHistory: {
            title: "Historial de pedidos",
            hawkerCentre: "Centro de comida",
            status: "Estado",
            filterAll: "Todos",
            statusPending: "Pendiente",
            statusPreparing: "En preparación",
            statusReady: "Listo",
            statusCompleted: "Completado",
            statusCancelled: "Cancelado",
            sortBy: "Ordenar por",
            sortNewest: "Más reciente",
            sortOldest: "Más antiguo"
        },
        feedback: {
            title: "Comentarios",
            formTitle: "Dejar un comentario",
            formSubtitle: "Califica un plato y cuéntale al puesto lo que piensas",
            hawkerCentre: "Centro de comida",
            stall: "Puesto",
            dish: "Plato",
            rating: "Calificación",
            yourName: "Tu nombre",
            comment: "Comentario",
            submit: "Enviar comentario",
            recentTitle: "Comentarios recientes",
            selectDishPrompt: "Selecciona un plato arriba para ver sus comentarios.",
            stallFormTitle: "Deja un comentario o una queja sobre el puesto",
            stallFormSubtitle: "Comentario general sobre el puesto - independiente de la reseña del plato de arriba",
            category: "Categoría",
            selectCategory: "Selecciona una categoría",
            categoryFeedback: "Comentario",
            categoryComplaint: "Queja",
            message: "Mensaje"
        },
        favourites: {
            title: "♥ Mis favoritos",
            empty: "Aún no tienes favoritos - toca el corazón de cualquier plato para guardarlo aquí.",
            viewStall: "Ver puesto",
            remove: "Quitar"
        },
        auth: {
            vendorNav: "Acceso de Puesto",
            patronNav: "Acceso de Cliente",
            patronRole: "Cliente",
            vendorRole: "Puesto",
            signIn: "Iniciar sesión",
            emailPlaceholder: "Correo electrónico",
            passwordPlaceholder: "Contraseña",
            next: "Siguiente",
            forgotEmail: "¿Olvidaste tu correo?",
            forgotPassword: "¿Olvidaste tu contraseña?",
            notRegistered: "¿No estás registrado?",
            continueAsGuest: "Continuar como invitado",
            or: "O",
            createAccount: "Crear cuenta"
        },
        accountCreate: {
            title: "Crea tu cuenta",
            userIdPlaceholder: "ID de usuario",
            dob: "Fecha de nacimiento",
            day: "Día",
            month: "Mes",
            year: "Año",
            passwordTitle: "Necesitarás una contraseña",
            passwordHint: "Asegúrate de que tenga 8 caracteres o más",
            signUp: "Registrarse"
        },
        accountDetails: {
            title: "Detalles de la cuenta",
            phone: "Teléfono",
            phonePlaceholder: "+65...",
            avatarUrl: "URL del avatar (opcional)",
            avatarPlaceholder: "https://...",
            saveChanges: "Guardar cambios",
            logout: "Cerrar sesión"
        },
        forgotUser: {
            title: "Encuentra tu cuenta",
            flavorText: "Ingresa el correo electrónico o teléfono asociado a tu cuenta, en lugar de tu ID de usuario, para confirmar tu identidad",
            back: "Atrás"
        },
        forgotPass: {
            flavorText: "Ingresa el correo electrónico o ID de usuario asociado a tu cuenta para cambiar tu contraseña",
            credPlaceholder: "Correo electrónico o ID de usuario"
        },
        footer: {
            copyright: "HawkerHub 2026",
            terms: "Términos y servicios"
        },
        editOrder: {
            title: "Editar pedido",
            backToOrderHistory: "← Volver al historial de pedidos",
            loading: "Cargando pedido..."
        },
        selectStall: {
            searchPlaceholder: "Buscar nombre del puesto...",
            loadingStalls: "Cargando puestos..."
        },
        foodItem: {
            backToStalls: "← Volver a los puestos",
            favorite: "Favorito",
            menuItems: "Artículos del menú",
            addedToCart: "✓ ¡Artículo añadido al carrito!"
        },
        payment: {
            title: "Método de pago",
            fullName: "Nombre completo",
            email: "Correo electrónico",
            confirm: "Confirmar",
            back: "← Atrás",
            orderSummary: "Resumen del pedido",
            cardTitle: "Pago con tarjeta",
            cardSubtitle: "Ingresa los datos de tu tarjeta",
            cardholderName: "Nombre del titular",
            cardNumber: "Número de tarjeta",
            expiryDate: "Fecha de vencimiento",
            cvv: "CVV",
            billingAddress: "Dirección de facturación",
            billingPlaceholder: "Ingresa tu dirección de facturación",
            completePayment: "Completar pago",
            paynowTitle: "PayNow",
            paynowSubtitle: "Completa tu pago mediante PayNow",
            paynowScanInfo: "Escanea el código QR con tu app bancaria o ingresa tus datos abajo",
            qrCode: "Código QR",
            qrScanText: "Escanea con tu app de banca móvil",
            or: "O",
            payNowIdLabel: "PayNow Móvil/UEN/VPA",
            payNowIdPlaceholder: "Ingresa tu ID de PayNow",
            confirmPaynow: "Confirmar pago PayNow",
            cashTitle: "Pago en efectivo",
            cashSubtitle: "Paga en efectivo al recibir",
            cashInfo: "Prepara el monto exacto para una transacción más rápida",
            specialInstructions: "Instrucciones especiales (opcional)",
            specialInstructionsPlaceholder: "¿Alguna instrucción especial de entrega?",
            exactAmountNotice: "⚠️ Prepara el monto exacto:",
            confirmCash: "Confirmar pago en efectivo",
            applePayTitle: "Apple Pay",
            applePaySubtitle: "Completa tu pago con Apple Pay",
            applePayInfo: "Se requerirá Touch ID o Face ID para completar este pago",
            serviceFee: "Cargo por servicio",
            payWithApplePay: "Pagar con Apple Pay"
        },
        paymentSuccess: {
            title: "¡Pago exitoso!",
            subtitle: "Gracias por tu compra",
            orderDetails: "Detalles del pedido",
            orderNumber: "Número de pedido",
            dateTime: "Fecha y hora",
            email: "Correo electrónico",
            paymentSummary: "Resumen del pago",
            totalPaid: "Total pagado",
            orderStatus: "Estado del pedido",
            estimatedReady: "Listo estimado",
            timeRemaining: "Tiempo restante",
            confirmationEmailNotice: "📧 Se ha enviado un correo de confirmación a tu dirección de correo electrónico.",
            processingNotice: "📦 Tu pedido será procesado dentro de 24 horas.",
            printReceipt: "🖨️ Imprimir recibo",
            backToHome: "🏠 Volver al inicio"
        },
        vendorNav: {
            home: "Inicio",
            menu: "Menú",
            promotions: "Promociones",
            orders: "Pedidos",
            dashboard: "Panel",
            hygiene: "Higiene",
            feedback: "Comentarios",
            rental: "Alquiler"
        },
        vendorHome: {
            stallOverview: "Resumen del puesto",
            information: "Información",
            todaysSales: "Ventas de hoy",
            view: "Ver",
            ordersTaken: "🛒 Número de pedidos recibidos:",
            revenueGenerated: "💰 Ingresos generados:",
            viewMore: "Ver más",
            back: "Atrás"
        },
        vendorOrders: {
            title: "Pedidos activos"
        },
        vendorRental: {
            title: "Acuerdos de alquiler"
        },
        vendorHygiene: {
            title: "Inspección"
        },
        vendorFeedback: {
            averageRating: "Calificación promedio",
            feedbackReceived: "Comentarios recibidos",
            complaintsReceived: "Quejas recibidas",
            awaitingReply: "Esperando respuesta",
            menuItemReviews: "Reseñas de platos",
            averageDishRating: "Calificación promedio del plato (sobre 4,",
            reviews: "reseña(s))"
        }
    }
};
