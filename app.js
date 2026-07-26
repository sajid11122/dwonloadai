const express = require('express');
const https = require('https');
const http = require('http');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

// Direct Force Download Stream Engine
app.get('/download-file', (req, res) => {
    const videoUrl = req.query.url;
    const fileName = req.query.name || 'downloaded_video.mp4';

    if (!videoUrl) {
        return res.status(400).send('URL পাওয়া যায়নি!');
    }

    const client = videoUrl.startsWith('https') ? https : http;

    client.get(videoUrl, (stream) => {
        // Force Browser to Download as attachment instead of playing inline
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileName)}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        
        stream.pipe(res);
    }).on('error', (err) => {
        console.error('Download Error:', err);
        res.status(500).send('ডাউনলোড ব্যর্থ হয়েছে!');
    });
});

app.listen(PORT, () => {
    console.log(`=================================`);
    console.log(`🚀 Server running on: http://localhost:${PORT}`);
    console.log(`=================================`);
});