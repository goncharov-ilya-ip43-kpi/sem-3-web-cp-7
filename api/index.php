<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET");
header("Access-Control-Allow-Headers: Content-Type");

$host = "localhost";
$port = "5432";
$dbname = "kp7_test";
$user = "postgres";
$password = "";

$conn = pg_connect("host=$host port=$port dbname=$dbname user=$user password=$password");
if (!$conn) die("Connecting to PostgreSQL error");
pg_set_client_encoding($conn, "UTF8");

pg_query($conn, 
"CREATE TYPE submission_type AS ENUM (
    'direct',
    'localStorage'
)");

pg_query($conn, 
"CREATE TYPE event_type AS ENUM (
    'button play was pressed',
    'button close was pressed',
    'button start was pressed',
    'button stop was pressed',
    'button reload was pressed',
    'square touched top or bottom border',
    'square leaved animation field'
)");

pg_query($conn,
"CREATE TABLE IF NOT EXISTS events (
    id SERIAL PRIMARY KEY,
    submission_name submission_type NOT NULL,
    event_name event_type NOT NULL,
    defined_at TIMESTAMP DEFAULT now() NOT NULL
);");

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_GET['action']) && $_GET['action'] === "post_event") {
    $raw = file_get_contents("php://input");
    $data = json_decode($raw, true);

    $submission_name = $data['submission_name'] ?? null;
    $event_name = $data['event_name'] ?? null;
    $defined_at = $data['defined_at'] ?? null;

    if ($submission_name === null || $event_name === null) {
        echo json_encode([
            "status" => "error",
            "error" => "submission_name or event_name is null"
        ]);
    }

    if ($defined_at === null) {
        $result = pg_query_params(
            $conn,
            "INSERT INTO events (submission_name, event_name) VALUES ($1, $2) RETURNING id",
            [$submission_name, $event_name]
        );
    } else {
        $result = pg_query_params(
            $conn,
            "INSERT INTO events (submission_name, event_name, defined_at) VALUES ($1, $2, $3) RETURNING id",
            [$submission_name, $event_name, $defined_at]
        );
    }

    if (!$result) {
        echo json_encode([
            "status" => "error",
            "error" => pg_last_error($conn)
        ]);
        exit;
    }

    $row = pg_fetch_assoc($result);
    $insertedId = $row['id'];
    if ($row && $insertedId) {
        echo json_encode([
            "status" => "success",
            "id" => $insertedId
        ]);
        exit;
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['action']) && $_GET['action']  === "get_event") {
    $id = $_GET['id'] ?? null;

    if ($id === null) {
        echo json_encode([
            "status" => "error",
            "error" => "id is null"
        ]);
        exit;
    }

    $result = pg_query_params($conn, "SELECT * FROM events WHERE id=$1", [$id]);
    if (!$result) {
        echo json_encode([
            "status" => "error",
            "error" => pg_last_error($conn)
        ]);
        exit;
    }

    $row = pg_fetch_assoc($result);
    $submission_name = $row['submission_name'];
    $event_name = $row['event_name'];
    $defined_at = $row['defined_at'];
    if ($row && $submission_name && $event_name && $defined_at) {
        echo json_encode([
            "status" => "success",
            "submission_name" => $submission_name,
            "event_name" => $event_name,
            "defined_at" => (new DateTime($defined_at))->format('Y-m-d\TH:i:s.vP')
        ]);
        exit;
    }
    exit;
}
?>
