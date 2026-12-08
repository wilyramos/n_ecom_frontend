// File: frontend/src/modules/resenas/data/resenas-iniciales.ts
//
// Comentarios de Google que la portada mostraba fijos en el código. Se usan como respaldo
// mientras no haya comentarios visibles en la base de datos, y el admin puede cargarlos
// con un clic ("Cargar los comentarios actuales").

export interface ResenaInicial {
    autor: string;
    texto: string;
    /** Como lo mostraba Google ("Hace 2 semanas") */
    fechaTexto: string;
    foto?: string;
}

export const RESENAS_INICIALES: ResenaInicial[] = [
    {
        autor: "Brenda Huallpa",
        texto: "Excelente atención al cliente! Te explican a detalle las características del producto",
        fechaTexto: "hace 2 días",
        foto: "https://lh3.googleusercontent.com/a/ACg8ocIRwpPdjFuSZ6BAZw0M_exPcJ_bfrXmmfCsUO13u1LdKP4mRg=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Julio C. Patiño",
        texto: "Trato amable desde el ingreso a la tienda, buenos precios y buena experiencia para la compra en Neoshop",
        fechaTexto: "hace 2 días",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjWO637N56NDNxsb141AIyKzKhRf88kLFZsybwLcIauNhX7-TcKRIg=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Ada angella Quispe ayala",
        texto: "Excelente atención y muy buena experiencia de compra. Me orientaron muy bien y respondieron todas mis dudas. La tienda es 100% confiable.",
        fechaTexto: "hace 2 días",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjXDlc10-DTeBklFbxpWP0NXDhUTw-Rkv728nX5HFPhGrH-HUHzk=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Diego PremYT",
        texto: "Muy buena atención y excelente calidad de productos , muy recomendado.",
        fechaTexto: "hace 4 días",
        foto: "https://lh3.googleusercontent.com/a/ACg8ocLvdub-BnkUzF_rJk9wC29Yjak0pfDhZdaj7rvidLQ3AKoaYg=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Diana Millones",
        texto: "Buena experiencia, la atención excelente! Recomendado!",
        fechaTexto: "hace 4 días",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjWedBBkmNvyrr-s2tEoyVKWExiVwFnRNh6yaaCndEaNeJtSHI-O=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Paula Aranda",
        texto: "Muy bonita tienda y muy buena atención recomendado",
        fechaTexto: "hace 5 días",
        foto: "https://lh3.googleusercontent.com/a/ACg8ocK8B3TuPgTT_ELQpB9-DgdF4QT-RglNNhyEJfOKL7wEaUdY2V4=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "aracely inga silva",
        texto: "Lugar muy bonito y personal super amable qué me explico los diferentes modelos que tienen disponibles y me dio mucha comodidad comprar. Recomendado!!!",
        fechaTexto: "hace 5 días",
        foto: "https://lh3.googleusercontent.com/a/ACg8ocLO9to_0zaQZjOkhc6p2KJR3Tv1JLNNmQrDZqpMMQJs1Y9hPQ=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Flavio Sm",
        texto: "Todo bien, iphone sellado",
        fechaTexto: "hace 6 días",
        foto: "https://lh3.googleusercontent.com/a/ACg8ocLDfDfZvpOwK81FJBrtr44pfN4TYICL954K59SR4yepIQm7Ug=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Yamile Abarca",
        texto: "Muy buena experiencia, buena atención! Lo recomiendo ✨️",
        fechaTexto: "hace 6 días",
        foto: "https://lh3.googleusercontent.com/a/ACg8ocLYZQ6lz9mCwi3sOJktoyWmVP1L_bPUrt8oKCAV85JZ0pz0XQ=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "heyser Ruiz Garay",
        texto: "Excelente servicio, te enseñan todas las características del equipo y te brindan seguridad al comprarlo. 💪🏻🙌🏻…",
        fechaTexto: "Hace una semana",
        foto: "https://lh3.googleusercontent.com/a/ACg8ocKoT_y0-4aO4TlgeE-mDepK-ox15ZpRHuz1tR7_a5nBl7DVeA=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "xiomara cabana meza",
        texto: "Muy contenta con mi compra, El iPhone en perfectas condiciones, tal como se mostraba, bien protegido y dentro del tiempo acordado. Excelente atención y servicio. ¡100% recomendado! 😊…",
        fechaTexto: "Hace una semana",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjWF72rfW3SxAL5WevNbRPaeLBxLQpuWFsDWqNaXRnAy5iYk-Ox7=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "José Luis AT",
        texto: "Adquirí mi primer iPhone y me encanto se los recomiendo.Gracias Neoshop!!",
        fechaTexto: "Hace una semana",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjVWK4NdTgjMqCRMCkfW-vDAPhkhK0TwlGc4X8olbmIBUiSlmDUZ=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Richard David Luna Olave",
        texto: "La atención es sumamente rápida, no hubo demora, y sobre todo que es empresa y te da la seguridad ante cualquier imprevisto.",
        fechaTexto: "Hace 2 semanas",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjXM97NauZjwd_2aNkZLM3FMH2l3Yn5WgP2G_9ct25yIWOxDFdi66w=w50-h50-p-rp-mo-ba12-br100",
    },
    {
        autor: "SOFIA OROZCO",
        texto: "muy buena atención de ani, muy amable, quede contenta con mi compra 🥰…",
        fechaTexto: "Hace 2 semanas",
        foto: "https://lh3.googleusercontent.com/a/ACg8ocKjHYZhzOLygtif582hhj50JXYTSsvS8SSbPF46-PVEgsHuxQ=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Betsabe Ardela",
        texto: "Excelente y tienen mucha paciencia y te brinda confiabilidad",
        fechaTexto: "Hace 3 semanas",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjUuI3dm7_pD2TNyQj6CpZ1ITNApRp0AzV3Rc-eRDPF36R36TTqW1A=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Lizbethd Alexandra Condori Fajardo",
        texto: "Buen trato\nBuen precio",
        fechaTexto: "Hace 3 semanas",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjUosFy_lJGbeFIKEwICPK5n7jv_VSenk3fH7_w6wlkc43h_kAT6Lw=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Mariluz Cochachin",
        texto: "Muy buena atención y excelente servicio. Mi pedido llegó a provincia en perfectas condiciones y todo salió muy bien. Siempre estuvieron atentos y respondieron mis dudas con mucha amabilidad. ¡Muy contenta con mi compra!",
        fechaTexto: "Hace 3 semanas",
        foto: "https://lh3.googleusercontent.com/a/ACg8ocIUV9duqUj5hynK_yy3ZyVH8n0tU1eqWBYqR_xqBzUxmnBvUA=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Carlos Chicoma",
        texto: "Buenos precios!",
        fechaTexto: "Hace un mes",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjV-gw52fEB26mzm8Xz6g8Sr3yh56bb1nA-KfB3RpQoXoGuVhbw9vA=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Alejandro García",
        texto: "TODO MUY EXCELENTE. LA ATENCION Y EL TRATO DE PARTE DE LAS SEÑORITAS, MI PEDIDO ME LLEGO A MI PROVINCIA, GRACIAS A NEOSHOP, PRONTO PEDIRE MAS COSAS",
        fechaTexto: "Hace un mes",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjXwbmqMoCUasRCw1we1yesEMzFgmrqFPMTkjCB6tvcCWSHQJ65Y=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "fanny lu",
        texto: "Excelente atencion",
        fechaTexto: "Hace un mes",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjUO79A928LgfsI6Tg7GHChYvv_-WE4eYZ7hI-SB75L3TwpHswQqog=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Victoria Herebia",
        texto: "Excelente atención. Me ayudaron a elegir el equipo que necesitaba y resolvieron todas mis dudas con mucha paciencia. El proceso de compra fue rápido y todo salió perfecto. Muy recomendados!",
        fechaTexto: "Hace un mes",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjWdUr0M-2aT6txyg21nHEfPlqcBQ14enxYBuXMKSD5mbRU5phWC=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Antoni Llallico",
        texto: "Hace poco adquirí un equipo sellado y todo va muy bien, al principio tenia mis dudas obviamente pero me dieron mucha confianza, revisaron los IMEIs y estaban ok. Algo que destaco es la comunicación y acompañamiento que tienen con el cliente…",
        fechaTexto: "Hace un mes",
        foto: "https://lh3.googleusercontent.com/a/ACg8ocLZj4VcqN5OuDbdXvdvY52CoaANHU9mxIE6RN_-LUAJ1pLD1Q=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Noemi Anabella Ledesma De La Cruz",
        texto: "Excelente atencion, te atienden con amabilidad y brindan toda Información del producto",
        fechaTexto: "Hace un mes",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjXiYtRbgfhdhY38S5g2I0566diKEIh4utKFfcRknzy29XDbo84X=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Eglyhec Chirinos",
        texto: "Una atención personalizada, un grato ambiente y excelente equipos",
        fechaTexto: "Hace 2 meses",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjVE2hXSJhHg7jpwhRg3KYOAaCx4z8JyMHHqJjmv6GEp31WeYsmx=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Pedro Cárdenas Cabrera",
        texto: "Muy buena experiencia, muy atentos todos los chicos. Recomendado!",
        fechaTexto: "Hace 2 meses",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjVeLueseKOsDj-ZAcfbFyLfklXFFDWGLDFHF60VNj7fNVyuOik=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Marcelo Cruz Aguilar",
        texto: "Compré un iPhone 17 en esta tienda y la experiencia fue excelente. Desde que llegué recibí una atención muy amable y profesional. Además, ofrecen bebidas de cortesía mientras esperas, un detalle que hace la experiencia aún más agradable.…",
        fechaTexto: "Hace 2 meses",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjU2nfyUmziEfJcstuSodSrzF98J-UjKM9feXABXpMIdZP_kI28Z=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Milagros motta jesus",
        texto: "Excelente atención, muy amable y atentos. Quedé muy satisfecha con el servicio. ¡Totalmente recomendado!",
        fechaTexto: "Hace 2 meses",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjW5-5bkgOndWf7101lp_T4AU8esvsoETsN5yDI5UZAEeKfatDhI=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Alison Andrea",
        texto: "Super buena atención, confiable e inmediato",
        fechaTexto: "Hace 2 meses",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjUAfteV3aNldMAoI7Wq8Cs2iirUkF1AMr1PyoTRpfuijRth8uq6hg=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "CARLOS HENDRHYS VASQUEZ SANCHEZ",
        texto: "Excelente servicio, muy amables y con respecto al equipo todo original y un 100/10. 100% confiables 😎✌🏻…",
        fechaTexto: "Hace 2 meses",
        foto: "https://lh3.googleusercontent.com/a/ACg8ocK9jfYbmuc10Q7UHGlILnRdvzsPVCQiFS2CfAN7jxhpWNtljQ=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Cristina",
        texto: "Excelente atención, 100% confiable y recomendable.",
        fechaTexto: "Hace 2 meses",
        foto: "https://lh3.googleusercontent.com/a/ACg8ocKmhRFiwxUmaW1fVcr6qBeHsHCRya3GHVeWEgYqV-z_pJ2nsNCS=w50-h50-p-rp-mo-br100",
    },
    {
        autor: "Monica Quispe Gomez",
        texto: "100% seguro , equipo registrado en lista blanca que era lo más importante para mí , totalmente nuevo y sellado , buena atención por parte de los trabajadores ✨",
        fechaTexto: "Hace 2 meses",
        foto: "https://lh3.googleusercontent.com/a-/ALV-UjW48dsLDXvw9k8Xh6jXh3ZwvFNW5Zfq_FEg_kl7M--jue5BAJou=w50-h50-p-rp-mo-br100",
    },
];
