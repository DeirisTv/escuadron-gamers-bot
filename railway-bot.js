const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const axios = require('axios');
const cheerio = require('cheerio');

// Configuración del bot usando variables de entorno
const config = {
    token: process.env.DISCORD_TOKEN || 'TU_TOKEN_AQUI',
    channelId: process.env.CHANNEL_ID || 'TU_CHANNEL_ID_AQUI',
    websiteUrl: 'https://www.escuadrongamers.com/',
    checkInterval: 300000, // 5 minutos
};

// Sistema de memoria simple para Railway
let publishedPosts = [];

class EscuadronBot {
    constructor() {
        this.client = new Client({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent
            ]
        });
        this.setupEventHandlers();
    }

    setupEventHandlers() {
        this.client.on('ready', () => {
            console.log(`✅ Bot conectado como ${this.client.user.tag}`);
            console.log(`🔍 Monitoreando: ${config.websiteUrl}`);
            console.log(`📡 Railway deployment activo`);
            this.startMonitoring();
        });

        this.client.on('error', (error) => {
            console.error('❌ Error del cliente Discord:', error);
        });

        this.client.on('messageCreate', async (message) => {
            if (message.content === '!check' && !message.author.bot) {
                await this.checkForNewPosts();
                message.reply('✅ Verificación manual completada');
            }
        });
    }

    async scrapeWebsite() {
        try {
            console.log('🔍 Escaneando el sitio web...');
            const response = await axios.get(config.websiteUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                },
                timeout: 10000
            });

            const $ = cheerio.load(response.data);
            const posts = [];

            const postSelectors = [
                'article', '.post', '.entry', '.news-item', 
                '.blog-post', '.content-item', '.post-item'
            ];

            let foundPosts = false;
            
            for (const selector of postSelectors) {
                const elements = $(selector);
                if (elements.length > 0) {
                    console.log(`📰 Encontrados ${elements.length} elementos con selector: ${selector}`);
                    
                    elements.each((index, element) => {
                        const $el = $(element);
                        
                        const titleSelectors = ['h1', 'h2', 'h3', '.title', '.post-title', '.entry-title'];
                        let title = '';
                        for (const titleSel of titleSelectors) {
                            title = $el.find(titleSel).first().text().trim();
                            if (title) break;
                        }
                        
                        let link = $el.find('a').first().attr('href');
                        if (link && !link.startsWith('http')) {
                            link = new URL(link, config.websiteUrl).href;
                        }
                        
                        const descSelectors = ['.excerpt', '.summary', '.description', 'p'];
                        let description = '';
                        for (const descSel of descSelectors) {
                            description = $el.find(descSel).first().text().trim();
                            if (description && description.length > 50) break;
                        }
                        
                        let image = $el.find('img').first().attr('src');
                        if (image && !image.startsWith('http') && !image.startsWith('data:')) {
                            image = new URL(image, config.websiteUrl).href;
                        }

                        if (title && link) {
                            posts.push({
                                title: title.substring(0, 256),
                                description: description.substring(0, 2048),
                                link: link,
                                image: image,
                                date: new Date().toISOString(),
                                id: this.generatePostId(title, link)
                            });
                        }
                    });
                    foundPosts = true;
                    break;
                }
            }

            if (!foundPosts) {
                console.log('🔍 Buscando enlaces alternativos...');
                $('a').each((index, element) => {
                    const $link = $(element);
                    const href = $link.attr('href');
                    const text = $link.text().trim();
                    
                    if (href && text && text.length > 10 && 
                        (href.includes('/20') || href.includes('noticia') || href.includes('post'))) {
                        
                        let fullUrl = href;
                        if (!href.startsWith('http')) {
                            fullUrl = new URL(href, config.websiteUrl).href;
                        }
                        
                        posts.push({
                            title: text.substring(0, 256),
                            description: 'Nueva publicación en Escuadrón Gamers',
                            link: fullUrl,
                            image: null,
                            date: new Date().toISOString(),
                            id: this.generatePostId(text, fullUrl)
                        });
                    }
                });
            }

            console.log(`📊 Total de posts encontrados: ${posts.length}`);
            return posts.slice(0, 10);

        } catch (error) {
            console.error('❌ Error al escanear el sitio web:', error.message);
            return [];
        }
    }

    generatePostId(title, link) {
        return Buffer.from(title + link).toString('base64').substring(0, 20);
    }

    async checkForNewPosts() {
        try {
            const posts = await this.scrapeWebsite();
            const newPosts = posts.filter(post => 
                !publishedPosts.some(published => published.id === post.id)
            );

            console.log(`🆕 Nuevas publicaciones encontradas: ${newPosts.length}`);

            for (const post of newPosts) {
                await this.publishToDiscord(post);
                publishedPosts.push({
                    id: post.id,
                    title: post.title,
                    publishedAt: new Date().toISOString()
                });
                
                await this.sleep(2000);
            }

            // Mantener solo los últimos 50 posts en memoria
            if (publishedPosts.length > 50) {
                publishedPosts = publishedPosts.slice(-50);
            }

        } catch (error) {
            console.error('❌ Error verificando nuevas publicaciones:', error);
        }
    }

    async publishToDiscord(post) {
        try {
            const channel = this.client.channels.cache.get(config.channelId);
            if (!channel) {
                console.error('❌ Canal no encontrado. Verifica el ID del canal.');
                return;
            }

            const embed = new EmbedBuilder()
                .setTitle(post.title)
                .setURL(post.link)
                .setDescription(post.description || 'Nueva publicación en Escuadrón Gamers')
                .setColor(0x00AE86)
                .setTimestamp()
                .setFooter({
                    text: 'Escuadrón Gamers',
                    iconURL: 'https://www.escuadrongamers.com/favicon.ico'
                });

            if (post.image && post.image.startsWith('http')) {
                embed.setImage(post.image);
            }

            await channel.send({
                content: '🚨 **¡ACTUALIZACIÓN EN ESCUADRÓN GAMERS!**',
                embeds: [embed]
            });

            console.log(`✅ Publicado: ${post.title}`);

        } catch (error) {
            console.error('❌ Error publicando en Discord:', error);
        }
    }

    startMonitoring() {
        this.checkForNewPosts();
        
        setInterval(() => {
            this.checkForNewPosts();
        }, config.checkInterval);
        
        console.log(`⏰ Monitoreo iniciado. Verificando cada ${config.checkInterval/60000} minutos`);
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async start() {
        try {
            await this.client.login(config.token);
        } catch (error) {
            console.error('❌ Error al iniciar el bot:', error);
            process.exit(1);
        }
    }
}

// Inicializar bot
const bot = new EscuadronBot();
bot.start();

// Manejo de errores
process.on('unhandledRejection', (error) => {
    console.error('❌ Error no manejado:', error);
});

process.on('uncaughtException', (error) => {
    console.error('❌ Excepción no capturada:', error);
    process.exit(1);
});
