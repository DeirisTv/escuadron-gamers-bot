# 🎮 Bot Discord - Escuadrón Gamers

Este bot monitorea automáticamente tu sitio web y comparte las nuevas publicaciones en Discord.

## 📋 Requisitos

- Node.js 16 o superior
- Una cuenta de Discord Developer
- Permisos de administrador en tu servidor Discord

## 🚀 Configuración

### 1. Crear el Bot en Discord

1. Ve a [Discord Developer Portal](https://discord.com/developers/applications)
2. Haz clic en "New Application"
3. Ponle un nombre (ej: "Escuadrón Gamers Bot")
4. Ve a la sección "Bot" en el menú lateral
5. Haz clic en "Reset Token" y copia el token
6. Activa "Message Content Intent"

### 2. Configurar Permisos

En "OAuth2" > "URL Generator":
- **Scopes**: `bot`
- **Bot Permissions**: 
  - ✅ Send Messages
  - ✅ Embed Links  
  - ✅ Read Message History

### 3. Invitar el Bot al Servidor

1. Copia la URL generada y ábrela en tu navegador
2. Selecciona tu servidor y autoriza el bot

### 4. Obtener ID del Canal

1. En Discord, ve a Configuración de Usuario > Avanzado
2. Activa "Modo Desarrollador"
3. Haz clic derecho en el canal donde quieres las publicaciones
4. Selecciona "Copiar ID del Canal"

## 💻 Instalación

### 1. Instalar Node.js

Si no tienes Node.js instalado:
1. Ve a [nodejs.org](https://nodejs.org)
2. Descarga la versión LTS
3. Instálalo siguiendo las instrucciones

### 2. Configurar el Bot

1. Abre el archivo `bot.js`
2. Cambia estas líneas con tu información:

```javascript
const config = {
    token: 'TU_BOT_TOKEN_AQUÍ',           // Token del bot
    channelId: 'ID_DEL_CANAL_AQUÍ',       // ID del canal Discord
    websiteUrl: 'https://www.escuadrongamers.com/',
    checkInterval: 300000,                 // 5 minutos
    dataFile: 'published_posts.json'
};
```

### 3. Instalar Dependencias

Abre una terminal/cmd en la carpeta del bot y ejecuta:

```bash
npm install
```

### 4. Ejecutar el Bot

```bash
# Ejecutar una vez
npm start

# O para desarrollo (se reinicia automáticamente)
npm run dev
```

## 🔧 Personalización

### Cambiar Frecuencia de Verificación

Modifica `checkInterval` en el archivo de configuración:
- `60000` = 1 minuto
- `300000` = 5 minutos (recomendado)
- `600000` = 10 minutos

### Personalizar Mensajes

Puedes modificar el mensaje y el embed en la función `publishToDiscord()`:

```javascript
await channel.send({
    content: '🎮 **¡Nueva publicación!**', // Mensaje personalizado
    embeds: [embed]
});
```

### Cambiar Colores

Modifica el color del embed:
```javascript
.setColor(0x00AE86) // Verde
.setColor(0xFF0000) // Rojo  
.setColor(0x0099FF) // Azul
```

## 🎯 Comandos

Una vez que el bot esté funcionando:

- `!check` - Verificar manualmente nuevas publicaciones

## 📁 Archivos Generados

- `published_posts.json` - Registro de publicaciones ya compartidas

## 🔍 Solución de Problemas

### El bot no encuentra publicaciones

1. Verifica que el sitio web esté accesible
2. El bot intentará diferentes selectores CSS automáticamente
3. Revisa los logs en la consola para ver qué encuentra

### Error de permisos en Discord

1. Verifica que el bot tenga los permisos correctos
2. Asegúrate de que esté en el canal correcto
3. Verifica que el ID del canal sea correcto

### El bot se desconecta

1. Verifica que el token sea válido
2. Asegúrate de tener una conexión estable a internet

## 🚀 Mantener el Bot Ejecutándose 24/7

Para que el bot funcione siempre, puedes:

1. **Dejarlo ejecutándose en tu PC**
2. **Usar un servidor en la nube** (VPS, Railway, Heroku, etc.)
3. **Usar PM2** para gestión avanzada de procesos

## 📞 Soporte

Si tienes problemas:
1. Revisa los logs en la consola
2. Verifica la configuración
3. Asegúrate de que todas las dependencias estén instaladas

## 🔄 Actualizaciones

El bot verificará automáticamente nuevas publicaciones cada 5 minutos y solo publicará contenido nuevo que no haya compartido antes.
