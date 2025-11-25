<?php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = filter_input(INPUT_POST, 'name', FILTER_SANITIZE_STRING);
    $number = filter_input(INPUT_POST, 'number', FILTER_SANITIZE_NUMBER_INT);
    $score = filter_input(INPUT_POST, 'score', FILTER_SANITIZE_NUMBER_INT);

    if ($name && $number && $score !== false) {
        $data = "$name|$number|$score\n";
        file_put_contents('scores.txt', $data, FILE_APPEND | LOCK_EX);
        echo "Puntaje guardado con éxito.";
    } else {
        echo "Error: Datos inválidos.";
    }
} else {
    echo "Método no permitido.";
}
?>
