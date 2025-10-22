const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const app = express();

// Manifesto do addon
app.get('/manifest.json', (req, res) => {
    res.json({
        id: "comando4k-addon",
        version: "1.0.0",
        name: "Comando 4K Filmes",
        resources: ["catalog", "meta", "stream"],
        types: ["movie"],
        catalogs: [
            {type: "movie", id: "comando4k", name: "Filmes 4K Comando"}
        ]
    });
});

// Catalog endpoint
app.get('/catalog/:type/:id', async (req, res) => {
    try {
        const url = 'https://comando4kfilmes.xyz/4k'; // Página de filmes 4K
        const { data } = await axios.get(url);
        const $ = cheerio.load(data);

        let movies = [];
        $('.movie-item').each((i, el) => {
            movies.push({
                id: $(el).find('a').attr('href'), // link da página do filme
                name: $(el).find('h2').text(),
                type: 'movie',
                poster: $(el).find('img').attr('src')
            });
        });

        res.json({ metas: movies });
    } catch (err) {
        console.error(err);
        res.json({ metas: [] });
    }
});

// Meta endpoint
app.get('/meta/:type/:id', async (req, res) => {
    try {
        const { data } = await axios.get(req.params.id);
        const $ = cheerio.load(data);

        res.json({
            id: req.params.id,
            name: $('.movie-title').text(),
            type: 'movie',
            poster: $('.poster img').attr('src'),
            description: $('.description').text()
        });
    } catch (err) {
        console.error(err);
        res.json({});
    }
});

// Stream endpoint (apenas 4K)
app.get('/stream/:type/:id', async (req, res) => {
    try {
        const { data } = await axios.get(req.params.id);
        const $ = cheerio.load(data);

        let streams = [];
        $('.download-links a').each((i, el) => {
            const linkText = $(el).text();
            if (linkText.includes('4K')) { // filtra apenas 4K
                streams.push({
                    title: $('.movie-title').text(),
                    url: $(el).attr('href'),
                    quality: '2160p',
                    type: 'movie'
                });
            }
        });

        res.json(streams);
    } catch (err) {
        console.error(err);
        res.json([]);
    }
});

// Inicia o servidor
app.listen(7000, () => console.log('Addon Comando 4K rodando na porta 7000'));

