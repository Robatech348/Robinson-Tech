<?php
// Basic Twilio SMS sender endpoint.
// Expects JSON body: { "to": "+254700025814", "message": "..." }

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
  exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data)) {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Invalid JSON']);
  exit;
}

$to = isset($data['to']) ? trim((string)$data['to']) : '';
$message = isset($data['message']) ? trim((string)$data['message']) : '';

if ($to === '' || $message === '') {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Missing to/message']);
  exit;
}

// Credentials via environment variables (recommended).
// Set in your server (XAMPP/Apache) environment or adjust here.
$twilioSid = getenv('TWILIO_ACCOUNT_SID') ?: '';
$twilioAuth = getenv('TWILIO_AUTH_TOKEN') ?: '';
$twilioFrom = getenv('TWILIO_FROM_NUMBER') ?: '';

if ($twilioSid === '' || $twilioAuth === '' || $twilioFrom === '') {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'Twilio credentials not set (TWILIO_ACCOUNT_SID/TWILIO_AUTH_TOKEN/TWILIO_FROM_NUMBER)']);
  exit;
}

$url = "https://api.twilio.com/2010-04-01/Accounts/{$twilioSid}/Messages.json";

$postFields = http_build_query([
  'To' => $to,
  'From' => $twilioFrom,
  'Body' => $message,
]);

$ch = curl_init($url);
curl_setopt_array($ch, [
  CURLOPT_POST => true,
  CURLOPT_POSTFIELDS => $postFields,
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_USERPWD => $twilioSid . ':' . $twilioAuth,
  CURLOPT_HTTPAUTH => CURLAUTH_BASIC,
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

if ($httpCode >= 200 && $httpCode < 300) {
  echo json_encode(['ok' => true, 'sid' => $decoded['sid'] ?? null]);
} else {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'Twilio API error', 'detail' => $decoded]);
}

