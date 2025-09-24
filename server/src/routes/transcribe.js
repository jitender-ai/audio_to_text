const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');

const router = express.Router();

const upload = multer({
	storage: multer.memoryStorage(),
	limits: { fileSize: 2 * 1024 * 1024 * 1024 }
});

router.post('/', upload.single('file'), async (req, res, next) => {
	try {
		const apiKey = process.env.ELEVENLABS_API_KEY;
		if (!apiKey) {
			return res.status(500).json({ error: { message: 'Missing ELEVENLABS_API_KEY' } });
		}

		const { model_id, language_code, diarize, num_speakers, tag_audio_events, webhook, webhook_metadata, use_multi_channel, diarization_threshold } = req.body;

		const formData = new FormData();
		if (req.file) {
			formData.append('file', req.file.buffer, { filename: req.file.originalname || 'audio.wav' });
		}
		if (model_id) formData.append('model_id', model_id);
		if (language_code) formData.append('language_code', language_code);
		if (typeof diarize !== 'undefined') formData.append('diarize', String(diarize));
		if (typeof num_speakers !== 'undefined') formData.append('num_speakers', String(num_speakers));
		if (typeof tag_audio_events !== 'undefined') formData.append('tag_audio_events', String(tag_audio_events));
		if (typeof webhook !== 'undefined') formData.append('webhook', String(webhook));
		if (typeof webhook_metadata !== 'undefined') formData.append('webhook_metadata', String(webhook_metadata));
		if (typeof use_multi_channel !== 'undefined') formData.append('use_multi_channel', String(use_multi_channel));
		if (typeof diarization_threshold !== 'undefined') formData.append('diarization_threshold', String(diarization_threshold));

		const response = await axios.post('https://api.elevenlabs.io/v1/speech-to-text', formData, {
			headers: {
				'xi-api-key': apiKey,
				...formData.getHeaders()
			},
			timeout: 300000
		});

		return res.status(response.status).json(response.data);
	} catch (err) {
		if (err.response) {
			return res.status(err.response.status).json(err.response.data);
		}
		return next(err);
	}
});

router.post('/url', async (req, res, next) => {
	try {
		const apiKey = process.env.ELEVENLABS_API_KEY;
		if (!apiKey) {
			return res.status(500).json({ error: { message: 'Missing ELEVENLABS_API_KEY' } });
		}
		const body = req.body || {};
		const response = await axios.post('https://api.elevenlabs.io/v1/speech-to-text', body, {
			headers: {
				'xi-api-key': apiKey,
				'Content-Type': 'application/json'
			},
			timeout: 300000
		});
		return res.status(response.status).json(response.data);
	} catch (err) {
		if (err.response) {
			return res.status(err.response.status).json(err.response.data);
		}
		return next(err);
	}
});

module.exports = router;
