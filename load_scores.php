<?php
header('Content-Type: application/json');
$scores = [];
if (file_exists('scores.txt')) {
    $lines = file('scores.txt', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        list($name, $number, $score) = explode('|', $line);
        $scores[] = [
            'name' => htmlspecialchars($name),
            'number' => htmlspecialchars($number),
            'score' => (int)$score
        ];
    }
    // Opcional: ordenar los puntajes de mayor a menor
    usort($scores, function($a, $b) {
        return $b['score'] - $a['score'];
    });
}
echo json_encode($scores);
?>
