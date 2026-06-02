<?php
// Gemini AI Agent endpoint.
// Expects JSON body: { "message": "..." }
// Returns JSON: { ok: true, reply: "..." } or { ok:false, error:"..." }

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
  exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data) || !isset($data['message'])) {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Invalid JSON / missing message']);
  exit;
}

$message = trim((string)$data['message']);
if ($message === '') {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Message is empty']);
  exit;
}

$apiKey = getenv('GEMINI_API_KEY') ?: '';
if ($apiKey === '') {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'GEMINI_API_KEY not set']);
  exit;
}

// Use Gemini REST API (latest). Model can be adjusted.
$model = getenv('GEMINI_MODEL') ?: 'gemini-1.5-flash';

$system = "You are an IT and cybersecurity assistant for Robinson Tech. Provide practical, step-by-step guidance. Ask clarifying questions when needed. Keep answers concise and actionable. Avoid unsafe instructions.";

$prompt = $system . "\n\nUser message:\n" . $message;

$url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";

$body = [
  'contents' => [
    [
      'role' => 'user',
      'parts' => [
        ['text' => $prompt]
      ]
    ]
  ],
  'generationConfig' => [
    'temperature' => 0.7,
    'maxOutputTokens' => 600
  ]
];

$ch = curl_init($url);
curl_setopt_array($ch, [
  CURLOPT_POST => true,
  CURLOPT_POSTFIELDS => json_encode($body),
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_HTTPHEADER => [
    'Content-Type: application/json'
  ],
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlErr = curl_error($ch);
curl_close($ch);

if ($response === false) {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'cURL error', 'detail' => $curlErr]);
  exit;
}

$decoded = json_decode($response, true);

if ($httpCode < 200 || $httpCode >= 300) {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'Gemini API error', 'detail' => $decoded]);
  exit;
}

$reply = $decoded['candidates'][0]['content']['parts'][0]['text'] ?? '';
if (trim($reply) === '') {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'Empty Gemini reply', 'detail' => $decoded]);
  exit;
}

echo json_encode(['ok' => true, 'reply' => $reply]);

