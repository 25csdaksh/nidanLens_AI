# Production Verification Results

- **Live Render AI Service (`https://nidanlens-ai-service.onrender.com/api/v1/analyze`)**: Verified `200 OK` in `16.77s` with `14` extracted parameters and `14` explanations on the synthetic Aarogyam Diagnostics fixture.
- **Live Render AI Chat (`https://nidanlens-ai-service.onrender.com/api/v1/chat`)**: Verified `is_mock: false` live Gemini response.
- **Live `gemini-2.5-flash` with `thinkingBudget: 0`**: Verified `200 OK` in `2.36s`.
- **Live Render Backend (`https://nidanlens-backend.onrender.com/api/v1/ready`)**: Verified `database: connected`.
- **Note**: If `AI_SERVICE_TIMEOUT_MS` was manually set to `30000` in the Render Dashboard, update or remove that override so the `120000` default takes effect.
