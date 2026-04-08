****ESPECIFICACIÓN DE REQUERIMIENTOS DE SOFTWARE****

****Sistema Web de Ventas Online – SAMMERS-JEANS****

  

****1\. Introducción****

****1.1 Propósito del documento****

****Este documento describe los requerimientos funcionales y no funcionales del sistema web SAMMERS-JEANS, una plataforma de comercio electrónico destinada a la venta de pantalones en línea dentro de Colombia.****

****El documento servirá como guía para el diseño, desarrollo, validación y mantenimiento del sistema.****

  

****1.2 Alcance del sistema****

****SAMMERS-JEANS será una tienda virtual que permitirá a los usuarios:****

-   ****Registrarse y autenticarse de forma segura****
-   ****Navegar por el catálogo de productos****
-   ****Comprar pantalones en línea****
-   ****Realizar pagos electrónicos en moneda COP****
-   ****Consultar historial de compras****
-   ****Recibir notificaciones por correo****

****El sistema incluirá un panel administrativo para:****

-   ****Gestión de productos****
-   ****Gestión de inventario****
-   ****Gestión de usuarios****
-   ****Gestión de pedidos****
-   ****Creación de promociones****
-   ****Generación de reportes mensuales****

****La tienda funcionará únicamente en Colombia y calculará automáticamente el IVA.****

  

****2\. Descripción general del sistema****

****2.1 Perspectiva del sistema****

****El sistema será una aplicación web responsive compuesta por:****

-   ****Frontend web****
-   ****Backend API en Python****
-   ****Base de datos administrada en Supabase****
-   ****Sistema de autenticación Supabase Auth****
-   ****Almacenamiento de imágenes en Supabase Storage****
-   ****Integración con pasarelas de pago****

  

****2.2 Tecnologías del sistema****

****Frontend****

-   ****React****
-   ****HTML5, CSS3, JavaScript****
-   ****Librería UI moderna (Material UI, Tailwind o similar)****

****Backend****

-   ****Python con FastAPI o Django****
-   ****API REST para lógica de negocio****

****Base de datos y autenticación****

-   ****Supabase (PostgreSQL administrado)****
-   ****Supabase Auth para registro y login****
-   ****Supabase Storage para imágenes de productos****

****Integraciones externas****

-   ****Pagos: Nequi y Bancolombia****
-   ****Servicio de correo electrónico automático****

  

****3\. Actores del sistema****

****Visitante****

****Usuario que navega sin registrarse.****

****Cliente****

****Usuario registrado que compra productos.****

****Administrador****

****Encargado de gestionar productos, usuarios, pedidos e inventario.****

  

****4\. Requerimientos funcionales****

  

****RF1 – Gestión de cuentas de usuario****

****El sistema permitirá:****

-   ****Registro con correo y contraseña****
-   ****Confirmación por correo electrónico****
-   ****Inicio de sesión seguro****
-   ****Recuperación de contraseña****
-   ****Mensajes de error por datos inválidos****

****La autenticación será gestionada mediante Supabase Auth.****

  

****RF2 – Navegación del catálogo****

****El sistema permitirá:****

-   ****Navegar por categorías****
-   ****Filtrar por talla, precio, color y material****
-   ****Buscar productos por texto****
-   ****Acceder sin iniciar sesión****
-   ****Visualización adaptable a móviles****

  

****RF3 – Carrito de compras****

****El sistema permitirá:****

-   ****Agregar productos****
-   ****Eliminar productos****
-   ****Modificar cantidades****
-   ****Vaciar carrito****
-   ****Verificar stock antes de agregar****

  

****RF4 – Proceso de compra****

****El sistema deberá:****

-   ****Solicitar dirección de envío****
-   ****Permitir seleccionar envío nacional manual****
-   ****Mostrar confirmación del pedido****
-   ****Enviar correo con detalles****

  

****RF5 – Pagos electrónicos****

****El sistema permitirá:****

-   ****Pago por Nequi****
-   ****Pago por Bancolombia****
-   ****Cálculo automático del IVA****
-   ****Confirmación del estado del pago****
-   ****Validación de transacción exitosa****

  

****RF6 – Gestión de productos (administrador)****

****El administrador podrá:****

-   ****Crear productos****
-   ****Editar productos****
-   ****Actualizar stock****
-   ****Visualizar cambios en inventario****

  

****RF7 – Gestión de usuarios****

****El administrador podrá:****

-   ****Consultar usuarios registrados****
-   ****Editar información****
-   ****Eliminar cuentas****

  

****RF8 – Correos automáticos****

****El sistema enviará correos por:****

-   ****Registro exitoso****
-   ****Recuperación de contraseña****
-   ****Confirmación de compra****

  

****RF9 – Navegación sin registro****

****El visitante podrá:****

-   ****Ver catálogo****
-   ****Ver fichas de productos****
-   ****Agregar al carrito****

****Pero deberá registrarse para pagar.****

  

****RF10 – Búsqueda de productos****

****El sistema permitirá búsqueda por:****

-   ****Nombre****
-   ****Categoría****
-   ****Palabras clave****

  

****RF11 – Reseñas de productos****

****El sistema permitirá:****

-   ****Comentar productos comprados****
-   ****Calificar con estrellas****
-   ****Bloquear duplicados****

  

****RF12 – Inventario por variantes****

****El sistema gestionará:****

-   ****Stock por talla****
-   ****Stock por color****
-   ****Bloqueo automático sin existencias****

  

****RF13 – Promociones****

****El administrador podrá:****

-   ****Crear descuentos****
-   ****Definir fechas****
-   ****Mostrar precio anterior y nuevo****
-   ****Eliminar promociones automáticamente al vencer****

  

****RF14 – Historial de compras****

****El cliente podrá:****

-   ****Consultar pedidos anteriores****
-   ****Ver detalles completos****
-   ****Filtrar por fecha o estado****

  

****RF15 – Configuración de pagos****

****El administrador podrá:****

-   ****Activar o desactivar métodos****
-   ****Configurar cargos adicionales****
-   ****Mostrar solo métodos activos****

  

****RF16 – Variantes de productos****

****El administrador podrá:****

-   ****Asignar tallas y colores****
-   ****Mostrar variantes al cliente****

  

****RF17 – Notificaciones de envío****

****El sistema enviará correo cuando:****

-   ****El pedido sea enviado****
-   ****Se agregue número de guía****

  

****5\. Requerimientos no funcionales****

****5.1 Usabilidad****

-   ****Interfaz clara e intuitiva****
-   ****Diseño responsive****
-   ****Navegación simple****

****5.2 Rendimiento****

-   ****Carga de páginas menor a 3 segundos****
-   ****Soporte mínimo de 200 usuarios concurrentes****

****5.3 Seguridad****

-   ****Contraseñas encriptadas por Supabase Auth****
-   ****Comunicación HTTPS****
-   ****Protección contra ataques web comunes****

****5.4 Disponibilidad****

-   ****Disponibilidad del sistema 99% mensual****
-   ****Copias de seguridad automáticas en Supabase****

****5.5 Compatibilidad****

-   ****Navegadores modernos****
-   ****Dispositivos móviles y tablets****

  

****6\. Requerimientos legales****

****El sistema deberá incluir:****

-   ****Política de privacidad****
-   ****Términos y condiciones****
-   ****Consentimiento de tratamiento de datos personales según legislación colombiana****

  

****7\. Reportes del sistema****

****El sistema generará un reporte mensual para el administrador con:****

-   ****Total de ventas****
-   ****Ingresos del mes****
-   ****Productos vendidos****
-   ****Clientes activos****

  

****8\. Identidad visual****

-   ****Idioma: Español****
-   ****Colores principales: Blanco y Azul Rey****
-   ****Diseño moderno enfocado en moda jean****

  

****9\. Glosario****

****Cliente: usuario comprador****  
****Administrador: gestor del sistema****  
****Checkout: proceso de pago****  
****Inventario: cantidad disponible****  
****Pasarela de pago: sistema que procesa pagos****  
****Supabase: plataforma que gestiona base de datos, autenticación y almacenamiento****