# ElevenLabs Speech-to-Text API Complete Documentation

## Table of Contents
1. [Authentication](#authentication)
2. [API Endpoints](#api-endpoints)
3. [Request Formats](#request-formats)
4. [Parameters](#parameters)
5. [Response Formats](#response-formats)
6. [Code Examples](#code-examples)
7. [Error Handling](#error-handling)
8. [Best Practices](#best-practices)

## Authentication

### API Key Setup
1. **Get API Key**: Sign up at [elevenlabs.io](https://elevenlabs.io)
2. **Navigate to**: Account → Profile + API Key
3. **Copy API Key**: Store securely as environment variable

### Authentication Header
```http
xi-api-key: YOUR_ELEVENLABS_API_KEY
```

## API Endpoints

### Base URL
```
https://api.elevenlabs.io/v1
```

### Main Speech-to-Text Endpoints

#### 1. Create Transcript (File Upload)
```http
POST /speech-to-text
```

#### 2. Create Transcript (Cloud URL)
```http
POST /speech-to-text
```

#### 3. Get Transcript Status
```http
GET /speech-to-text/{transcript_id}
```

## Request Formats

### 1. File Upload Request

#### Headers
```http
Content-Type: multipart/form-data
xi-api-key: YOUR_API_KEY
Accept: application/json
```

#### Form Data Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `file` | File | Yes* | Audio/video file (max 2GB) |
| `model_id` | String | No | Model identifier (default: "scribe_v1") |
| `language_code` | String | No | ISO language code (e.g., "en", "fr", "es") |
| `diarize` | Boolean | No | Enable speaker diarization |
| `num_speakers` | Integer | No | Expected number of speakers |
| `webhook` | Boolean | No | Process asynchronously with webhook |
| `webhook_metadata` | String | No | Custom metadata for webhook |
| `use_multi_channel` | Boolean | No | Process multiple audio channels |
| `tag_audio_events` | Boolean | No | Tag non-speech events |
| `diarization_threshold` | Float | No | Speaker separation threshold |

*Either `file` or `cloud_storage_url` is required

### 2. Cloud URL Request

#### Headers
```http
Content-Type: application/json
xi-api-key: YOUR_API_KEY
Accept: application/json
```

#### JSON Body
```json
{
  "cloud_storage_url": "https://example.com/audio.mp3",
  "model_id": "scribe_v1",
  "language_code": "en",
  "diarize": true,
  "num_speakers": 2,
  "webhook": false,
  "webhook_metadata": "custom-tracking-id",
  "use_multi_channel": false,
  "tag_audio_events": true
}
```

## Parameters

### Core Parameters

#### `model_id` (String, Optional)
- **Default**: `"scribe_v1"`
- **Description**: AI model for transcription
- **Available Models**:
  - `scribe_v1`: Latest general-purpose model
  - `scribe_v2`: Enhanced accuracy model (if available)

#### `language_code` (String, Optional)
- **Description**: ISO 639-1 language code
- **Supported Languages**: 99 languages including:
  - `en` - English
  - `es` - Spanish
  - `fr` - French
  - `de` - German
  - `it` - Italian
  - `pt` - Portuguese
  - `zh` - Chinese
  - `ja` - Japanese
  - `ko` - Korean
  - `ar` - Arabic
  - And 89+ more languages

#### `diarize` (Boolean, Optional)
- **Default**: `false`
- **Description**: Enable speaker identification and labeling
- **Use Case**: Meetings, interviews, multi-speaker content

#### `num_speakers` (Integer, Optional)
- **Description**: Expected number of speakers (for diarization)
- **Range**: 1-10 speakers
- **Note**: Only used when `diarize=true`

### Advanced Parameters

#### `webhook` (Boolean, Optional)
- **Default**: `false`
- **Description**: Process request asynchronously
- **Use Case**: Large files or batch processing

#### `webhook_metadata` (String, Optional)
- **Description**: Custom tracking data returned in webhook
- **Max Length**: 500 characters

#### `use_multi_channel` (Boolean, Optional)
- **Default**: `false`
- **Description**: Process each audio channel separately
- **Response**: Returns separate transcripts per channel

#### `tag_audio_events` (Boolean, Optional)
- **Default**: `false`
- **Description**: Identify non-speech sounds
- **Examples**: `[MUSIC]`, `[LAUGHTER]`, `[APPLAUSE]`, `[COUGH]`

#### `diarization_threshold` (Float, Optional)
- **Range**: 0.0 - 1.0
- **Default**: 0.22 (model-dependent)
- **Description**: Sensitivity for speaker separation
- **Higher Value**: Fewer speakers identified
- **Lower Value**: More speakers identified

### File Constraints

#### Supported Formats
- **Audio**: MP3, WAV, FLAC, AAC, M4A, OGG, WMA
- **Video**: MP4, MOV, AVI, MKV, WMV, FLV
- **Max File Size**: 2GB
- **Max Duration**: No explicit limit

#### Cloud Storage Support
- AWS S3 (with pre-signed URLs)
- Google Cloud Storage
- Cloudflare R2
- Azure Blob Storage
- Any HTTPS-accessible URL

## Response Formats

### Synchronous Response (webhook=false)

#### Success Response (200 OK)
```json
{
  "text": "Hello, this is the transcribed text from your audio file.",
  "language": "en",
  "model_id": "scribe_v1",
  "processing_time": 2.45,
  "transcript_id": "abc123def456",
  "speakers": [
    {
      "speaker_id": "speaker_0",
      "segments": [
        {
          "text": "Hello, this is speaker one.",
          "start": 0.0,
          "end": 3.2,
          "confidence": 0.98
        }
      ]
    },
    {
      "speaker_id": "speaker_1", 
      "segments": [
        {
          "text": "And this is speaker two responding.",
          "start": 3.5,
          "end": 7.1,
          "confidence": 0.96
        }
      ]
    }
  ],
  "words": [
    {
      "word": "Hello",
      "start": 0.0,
      "end": 0.5,
      "confidence": 0.99,
      "speaker": "speaker_0"
    },
    {
      "word": "this",
      "start": 0.6,
      "end": 0.8,
      "confidence": 0.98,
      "speaker": "speaker_0"
    }
  ],
  "segments": [
    {
      "text": "Hello, this is the complete segment.",
      "start": 0.0,
      "end": 3.2,
      "speaker": "speaker_0",
      "confidence": 0.97
    }
  ],
  "audio_events": [
    {
      "type": "music",
      "start": 10.5,
      "end": 15.2,
      "confidence": 0.94
    }
  ]
}
```

### Asynchronous Response (webhook=true)

#### Initial Response (202 Accepted)
```json
{
  "transcript_id": "abc123def456",
  "status": "processing",
  "message": "Transcription job queued successfully",
  "webhook_url": "https://your-webhook-endpoint.com",
  "estimated_completion": "2025-01-15T10:30:00Z"
}
```

#### Webhook Payload (POST to your webhook URL)
```json
{
  "transcript_id": "abc123def456",
  "status": "completed",
  "webhook_metadata": "custom-tracking-id",
  "result": {
    "text": "Transcribed content here...",
    "language": "en",
    "speakers": [...],
    "words": [...],
    "segments": [...]
  },
  "processing_time": 45.2,
  "timestamp": "2025-01-15T10:28:45Z"
}
```

### Multi-Channel Response (use_multi_channel=true)
```json
{
  "transcripts": {
    "channel_0": {
      "text": "Content from left channel",
      "language": "en",
      "speakers": [...],
      "words": [...]
    },
    "channel_1": {
      "text": "Content from right channel", 
      "language": "en",
      "speakers": [...],
      "words": [...]
    }
  },
  "combined_transcript": {
    "text": "Combined text from all channels",
    "language": "en"
  }
}
```

## Code Examples

### 1. File Upload - Python
```python
import requests

# Configuration
API_KEY = "your_elevenlabs_api_key"
AUDIO_FILE_PATH = "path/to/your/audio.mp3"

# Headers
headers = {
    "xi-api-key": API_KEY
}

# Form data
files = {
    "file": open(AUDIO_FILE_PATH, "rb")
}

data = {
    "model_id": "scribe_v1",
    "language_code": "en",
    "diarize": "true",
    "num_speakers": "2",
    "tag_audio_events": "true"
}

# Make request
response = requests.post(
    "https://api.elevenlabs.io/v1/speech-to-text",
    headers=headers,
    files=files,
    data=data
)

# Handle response
if response.status_code == 200:
    result = response.json()
    print("Transcription:", result["text"])
    print("Language:", result["language"])
    
    # Print speakers if diarization was enabled
    if "speakers" in result:
        for speaker in result["speakers"]:
            print(f"\n{speaker['speaker_id']}:")
            for segment in speaker["segments"]:
                print(f"  {segment['start']:.1f}s - {segment['end']:.1f}s: {segment['text']}")
else:
    print("Error:", response.status_code, response.text)
```

### 2. Cloud URL - Python
```python
import requests
import json

# Configuration
API_KEY = "your_elevenlabs_api_key"
AUDIO_URL = "https://example.com/path/to/audio.mp3"

# Headers
headers = {
    "xi-api-key": API_KEY,
    "Content-Type": "application/json"
}

# Request body
payload = {
    "cloud_storage_url": AUDIO_URL,
    "model_id": "scribe_v1",
    "language_code": "en",
    "diarize": True,
    "tag_audio_events": True,
    "webhook": False
}

# Make request
response = requests.post(
    "https://api.elevenlabs.io/v1/speech-to-text",
    headers=headers,
    json=payload
)

if response.status_code == 200:
    result = response.json()
    print("Transcription completed:", result["text"])
else:
    print("Error:", response.status_code, response.text)
```

### 3. Asynchronous with Webhook - Python
```python
import requests

# Configuration
API_KEY = "your_elevenlabs_api_key"
WEBHOOK_URL = "https://your-app.com/webhook/elevenlabs"
AUDIO_FILE_PATH = "large_audio_file.mp3"

# Headers
headers = {
    "xi-api-key": API_KEY
}

# Form data for async processing
files = {
    "file": open(AUDIO_FILE_PATH, "rb")
}

data = {
    "model_id": "scribe_v1",
    "diarize": "true",
    "webhook": "true",
    "webhook_metadata": "job-id-12345"
}

# Configure webhook endpoint (pseudo-code for Flask)
"""
@app.route('/webhook/elevenlabs', methods=['POST'])
def handle_elevenlabs_webhook():
    payload = request.json
    transcript_id = payload['transcript_id']
    status = payload['status']
    
    if status == 'completed':
        transcription_text = payload['result']['text']
        # Process the completed transcription
        save_transcription(transcript_id, transcription_text)
    elif status == 'failed':
        # Handle failed transcription
        handle_transcription_error(transcript_id, payload['error'])
    
    return {'status': 'received'}, 200
"""

# Make async request
response = requests.post(
    "https://api.elevenlabs.io/v1/speech-to-text",
    headers=headers,
    files=files,
    data=data
)

if response.status_code == 202:
    result = response.json()
    print("Job queued:", result["transcript_id"])
    print("Status:", result["status"])
else:
    print("Error:", response.status_code, response.text)
```

### 4. cURL Examples

#### File Upload
```bash
curl -X POST "https://api.elevenlabs.io/v1/speech-to-text" \
  -H "xi-api-key: YOUR_API_KEY" \
  -F "file=@audio.mp3" \
  -F "model_id=scribe_v1" \
  -F "language_code=en" \
  -F "diarize=true" \
  -F "num_speakers=2" \
  -F "tag_audio_events=true"
```

#### Cloud URL
```bash
curl -X POST "https://api.elevenlabs.io/v1/speech-to-text" \
  -H "xi-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "cloud_storage_url": "https://example.com/audio.mp3",
    "model_id": "scribe_v1",
    "language_code": "en",
    "diarize": true,
    "tag_audio_events": true
  }'
```

### 5. Node.js Example
```javascript
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

async function transcribeAudio() {
    const API_KEY = 'your_elevenlabs_api_key';
    const AUDIO_FILE_PATH = 'path/to/audio.mp3';
    
    try {
        // Create form data
        const formData = new FormData();
        formData.append('file', fs.createReadStream(AUDIO_FILE_PATH));
        formData.append('model_id', 'scribe_v1');
        formData.append('language_code', 'en');
        formData.append('diarize', 'true');
        formData.append('tag_audio_events', 'true');
        
        // Make request
        const response = await axios.post(
            'https://api.elevenlabs.io/v1/speech-to-text',
            formData,
            {
                headers: {
                    'xi-api-key': API_KEY,
                    ...formData.getHeaders()
                }
            }
        );
        
        console.log('Transcription:', response.data.text);
        console.log('Language:', response.data.language);
        
        // Handle speakers
        if (response.data.speakers) {
            response.data.speakers.forEach(speaker => {
                console.log(`\n${speaker.speaker_id}:`);
                speaker.segments.forEach(segment => {
                    console.log(`  ${segment.start}s - ${segment.end}s: ${segment.text}`);
                });
            });
        }
        
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
    }
}

transcribeAudio();
```

### 6. JavaScript (Browser) Example
```javascript
async function transcribeAudioFile(file) {
    const API_KEY = 'your_elevenlabs_api_key';
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('model_id', 'scribe_v1');
    formData.append('language_code', 'en');
    formData.append('diarize', 'true');
    formData.append('tag_audio_events', 'true');
    
    try {
        const response = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
            method: 'POST',
            headers: {
                'xi-api-key': API_KEY
            },
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Transcription:', result.text);
        return result;
        
    } catch (error) {
        console.error('Transcription failed:', error);
        throw error;
    }
}

// Usage with file input
document.getElementById('fileInput').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (file) {
        try {
            const transcription = await transcribeAudioFile(file);
            document.getElementById('transcriptionResult').textContent = transcription.text;
        } catch (error) {
            alert('Transcription failed: ' + error.message);
        }
    }
});
```

## Error Handling

### Common HTTP Status Codes

#### 200 - Success
```json
{
  "text": "Transcription successful",
  "language": "en"
}
```

#### 202 - Accepted (Async)
```json
{
  "transcript_id": "abc123",
  "status": "processing"
}
```

#### 400 - Bad Request
```json
{
  "error": {
    "type": "validation_error",
    "message": "Invalid language_code parameter",
    "code": "INVALID_LANGUAGE_CODE"
  }
}
```

#### 401 - Unauthorized
```json
{
  "error": {
    "type": "authentication_error", 
    "message": "Invalid or missing API key",
    "code": "INVALID_API_KEY"
  }
}
```

#### 413 - Payload Too Large
```json
{
  "error": {
    "type": "file_too_large",
    "message": "File size exceeds 2GB limit",
    "code": "FILE_TOO_LARGE"
  }
}
```

#### 422 - Unprocessable Entity
```json
{
  "error": {
    "type": "unsupported_format",
    "message": "Audio format not supported",
    "code": "UNSUPPORTED_FORMAT"
  }
}
```

#### 429 - Rate Limit Exceeded
```json
{
  "error": {
    "type": "rate_limit_error",
    "message": "Rate limit exceeded, try again later",
    "code": "RATE_LIMIT_EXCEEDED",
    "retry_after": 60
  }
}
```

#### 500 - Internal Server Error
```json
{
  "error": {
    "type": "server_error",
    "message": "Internal processing error",
    "code": "INTERNAL_ERROR"
  }
}
```

### Error Handling Best Practices

#### Python Error Handling
```python
import requests
import time

def transcribe_with_retry(file_path, max_retries=3):
    for attempt in range(max_retries):
        try:
            headers = {"xi-api-key": API_KEY}
            files = {"file": open(file_path, "rb")}
            data = {"model_id": "scribe_v1"}
            
            response = requests.post(
                "https://api.elevenlabs.io/v1/speech-to-text",
                headers=headers,
                files=files,
                data=data,
                timeout=300  # 5 minute timeout
            )
            
            if response.status_code == 200:
                return response.json()
            elif response.status_code == 429:  # Rate limited
                retry_after = int(response.headers.get('Retry-After', 60))
                print(f"Rate limited, waiting {retry_after} seconds...")
                time.sleep(retry_after)
                continue
            elif response.status_code == 413:  # File too large
                raise ValueError("Audio file too large (max 2GB)")
            elif response.status_code == 422:  # Unsupported format
                raise ValueError("Audio format not supported")
            else:
                response.raise_for_status()
                
        except requests.exceptions.Timeout:
            print(f"Request timeout, attempt {attempt + 1}/{max_retries}")
            if attempt == max_retries - 1:
                raise
        except requests.exceptions.RequestException as e:
            print(f"Request failed: {e}")
            if attempt == max_retries - 1:
                raise
    
    raise Exception("Max retries exceeded")
```

## Best Practices

### 1. File Optimization
- **Compress audio**: Use appropriate bitrates (32-128 kbps for speech)
- **Choose optimal format**: MP3 or WAV for best compatibility
- **Split large files**: Consider chunking files > 100MB
- **Remove silence**: Pre-process to remove long silent sections

### 2. Parameter Selection
- **Language hint**: Always specify `language_code` when known
- **Speaker count**: Set `num_speakers` for better diarization
- **Model selection**: Use latest model (`scribe_v1`) for best accuracy
- **Event tagging**: Enable only if needed to reduce processing time

### 3. Performance Optimization
- **Async processing**: Use webhooks for files > 10 minutes
- **Batch processing**: Queue multiple files efficiently
- **Caching**: Store results to avoid re-processing
- **Progress tracking**: Implement status checking for long jobs

### 4. Security
- **API key protection**: Store in environment variables
- **HTTPS only**: Always use secure connections
- **Input validation**: Validate file types and sizes before upload
- **Rate limiting**: Implement client-side rate limiting

### 5. Cost Management
- **Monitor usage**: Track API calls and processing time
- **Optimize parameters**: Use minimal necessary features
- **File preprocessing**: Clean audio before sending
- **Caching strategy**: Avoid duplicate transcriptions

### 6. Integration Patterns

#### Synchronous Pattern (Small Files)
```python
def quick_transcribe(audio_file):
    """For files < 5 minutes, < 50MB"""
    response = requests.post(url, headers=headers, files=files)
    return response.json()["text"]
```

#### Asynchronous Pattern (Large Files)
```python
def batch_transcribe(audio_files):
    """For large files or batch processing"""
    job_ids = []
    for file in audio_files:
        response = submit_async_job(file)
        job_ids.append(response["transcript_id"])
    
    # Poll for completion or use webhooks
    return job_ids
```

#### Streaming Pattern (Real-time)
```python
def stream_transcribe(audio_stream):
    """For real-time transcription"""
    # Note: ElevenLabs doesn't support streaming STT
    # Consider chunking approach instead
    chunks = split_audio_stream(audio_stream, chunk_size=30)
    results = []
    for chunk in chunks:
        result = transcribe_chunk(chunk)
        results.append(result)
    return combine_results(results)
```

### 7. Testing and Validation
- **Test with diverse audio**: Various accents, languages, quality levels
- **Validate outputs**: Check transcription accuracy against known text
- **Error simulation**: Test error conditions and edge cases
- **Performance monitoring**: Track response times and success rates

### 8. Production Deployment
- **Environment configuration**: Separate dev/staging/production API keys
- **Monitoring**: Set up alerts for failures and performance issues
- **Backup strategy**: Store original audio files for re-processing
- **Scaling**: Implement proper queuing and worker patterns

This comprehensive documentation covers all aspects of the ElevenLabs Speech-to-Text API, providing you with everything needed to successfully integrate transcription capabilities into your applications.