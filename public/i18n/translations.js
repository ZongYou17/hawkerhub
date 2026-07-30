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
            feedback: "Feedback"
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
            empty: "Your cart is empty"
        },
        orderHistory: {
            title: "Order History",
            hawkerCentre: "Hawker Centre",
            status: "Status"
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
            selectDishPrompt: "Select a dish above to see its feedback."
        },
        favourites: {
            title: "♥ My Favourites",
            empty: "No favourites yet - tap the heart on any dish to save it here.",
            viewStall: "View Stall",
            remove: "Remove"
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
            feedback: "反馈"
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
            empty: "购物车是空的"
        },
        orderHistory: {
            title: "订单记录",
            hawkerCentre: "小贩中心",
            status: "状态"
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
            selectDishPrompt: "请选择上方的菜品以查看反馈。"
        },
        favourites: {
            title: "♥ 我的收藏",
            empty: "还没有收藏 - 点击菜品上的爱心即可保存。",
            viewStall: "查看摊位",
            remove: "移除"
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
            feedback: "Maklum Balas"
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
            empty: "Troli anda kosong"
        },
        orderHistory: {
            title: "Sejarah Pesanan",
            hawkerCentre: "Pusat Penjaja",
            status: "Status"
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
            selectDishPrompt: "Pilih hidangan di atas untuk melihat maklum balasnya."
        },
        favourites: {
            title: "♥ Kegemaran Saya",
            empty: "Belum ada kegemaran - ketik ikon hati pada mana-mana hidangan untuk simpan di sini.",
            viewStall: "Lihat Gerai",
            remove: "Buang"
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
            feedback: "Comentarios"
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
            empty: "Tu carrito está vacío"
        },
        orderHistory: {
            title: "Historial de pedidos",
            hawkerCentre: "Centro de comida",
            status: "Estado"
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
            selectDishPrompt: "Selecciona un plato arriba para ver sus comentarios."
        },
        favourites: {
            title: "♥ Mis favoritos",
            empty: "Aún no tienes favoritos - toca el corazón de cualquier plato para guardarlo aquí.",
            viewStall: "Ver puesto",
            remove: "Quitar"
        }
    }
};
