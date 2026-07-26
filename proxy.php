<?php
// download.php — Direct File Force Downloader Engine
set_time_limit(0);

if (isset($_GET['url'])) {
    $fileUrl = $_GET['url'];
    $filename = isset($_GET['name']) ? $_GET['name'] : 'video.mp4';

    // Sanitize Filename
    $filename = preg_replace('/[^a-zA-Z0-9_\.-]/', '_', $filename);

    // Get remote content headers
    $ch = curl_init($fileUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HEADER, true);
    curl_setopt($ch, CURLOPT_NOBODY, true);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_exec($ch);
    $contentLength = curl_getinfo($ch, CURLINFO_CONTENT_LENGTH_DOWNLOAD);
    curl_close($ch);

    // Force Direct Attachment Download Headers
    header('Content-Description: File Transfer');
    header('Content-Type: application/octet-stream');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('Expires: 0');
    header('Cache-Control: must-revalidate, post-check=0, pre-check=0');
    header('Pragma: public');

    if ($contentLength > 0) {
        header('Content-Length: ' . $contentLength);
    }

    // Stream remote video directly to client buffer
    $ch = curl_init($fileUrl);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_WRITEFUNCTION, function($curl, $data) {
        echo $data;
        return strlen($data);
    });
    
    curl_exec($ch);
    curl_close($ch);
    exit;
} else {
    echo "Invalid Download Request";
}
?>