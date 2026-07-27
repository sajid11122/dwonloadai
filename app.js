const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const RAPIDAPI_KEY = 'eb8650f1c3mshd84bc375be079ddp1a40c1jsn2621598f261a';
const RAPIDAPI_HOST = 'social-download-all-in-one.p.rapidapi.com';

app.use(express.json());
app.use(express.static(__dirname));

// Helper: Unshorten URLs (pin.it / vt.tiktok.com ইত্যাদি আসল লিঙ্কে কনভার্ট করার জন্য)
async function resolveShortUrl(originalUrl) {
    try {
        if (originalUrl.includes('pin.it') || originalUrl.includes('vt.tiktok') || originalUrl.includes('youtu.be')) {
            const res = await axios.get(originalUrl, {
                maxRedirects: 10,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                }
            });
            return res.request.res.responseUrl || originalUrl;
        }
    } catch (e) {
        console.log('URL Resolve Warning:', e.message);
    }
    return originalUrl;
}

// 1. API Fetch Route
app.post('/api/fetch-video', async (req, res) => {
    let { url } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'URL প্রদান করুন!' });
    }

    try {
        // শর্ট লিঙ্ক থাকলে আসল লিঙ্ক বের করা
        url = await resolveShortUrl(url);

        const response = await axios.post(
            `https://${RAPIDAPI_HOST}/v1/social/autolink`,
            { url: url },
            {
                headers: {
                    'x-rapidapi-key': RAPIDAPI_KEY,
                    'x-rapidapi-host': RAPIDAPI_HOST,
                    'Content-Type': 'application/json'
                }
            }
        );

        res.json(response.data);
    } catch (error) {
        console.error('API Fetch Error:', error.response?.data || error.message);
        res.status(500).json({ error: 'ভিডিও মেটাডেটা প্রসেস করতে ব্যর্থ হয়েছে!' });
    }
});

// 2. Direct Force Download Stream Route
app.get('/download-file', async (req, res) => {
    const videoUrl = req.query.url;
    const fileName = req.query.name || 'downloaded_video.mp4';

    if (!videoUrl) {
        return res.status(400).send('URL পাওয়া যায়নি!');
    }

    try {
        // Stream video with Headers & Referer to bypass 403 Forbidden
        const response = await axios({
            method: 'get',
            url: videoUrl,
            responseType: 'stream',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': '*/*',
                'Referer': videoUrl
            }
        });

        // Safe header encoding for filename
        const safeFileName = encodeURIComponent(fileName).replace(/['()]/g, escape).replace(/\*/g, '%2A');

        res.setHeader('Content-Disposition', `attachment; filename="${safeFileName}"; filename*=UTF-8''${safeFileName}`);
        res.setHeader('Content-Type', response.headers['content-type'] || 'video/mp4');

        response.data.pipe(res);
    } catch (err) {
        console.error('Download Stream Error:', err.message);
        res.status(500).send('ডাউনলোড ব্যর্থ হয়েছে! ভিডিওটি সরাসরি স্ট্রিম করা যাচ্ছে না।');
    }
});

app.listen(PORT, () => {
    console.log(`=================================`);
    console.log(`🚀 Server running on: http://localhost:${PORT}`);
    console.log(`=================================`);
});
