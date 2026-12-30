<?php
if (PHP_SAPI !== 'cli') { exit; }

error_reporting(E_ALL);

final class TestRun
{
    public static int $passed = 0;
    public static int $failed = 0;
    public static bool $finished = false;

    public static function fail(string $name, string $reason): void
    {
        self::$failed++;
        echo 'FAIL ' . $name . ': ' . str_replace(["\r", "\n"], ' ', $reason) . PHP_EOL;
    }
}

function test(string $name, callable $body): void
{
    try {
        $body();
        TestRun::$passed++;
    } catch (Throwable $e) {
        $reason = $e instanceof UnexpectedValueException
            ? $e->getMessage()
            : get_class($e) . ': ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine();
        TestRun::fail($name, $reason);
    }
}

function check_same(mixed $expected, mixed $actual, string $label = 'value'): void
{
    if ($expected !== $actual) {
        throw new UnexpectedValueException(
            $label . ' expected ' . var_export($expected, true) . ', got ' . var_export($actual, true)
        );
    }
}

function check_amount(float $expected, mixed $actual, string $label = 'amount'): void
{
    if ((!is_float($actual) && !is_int($actual)) || !(abs($expected - $actual) < 0.005)) {
        throw new UnexpectedValueException(
            $label . ' expected ' . var_export($expected, true) . ', got ' . var_export($actual, true)
        );
    }
}

function check_amounts(array $expected, array $actual): void
{
    foreach ($expected as $key => $amount) {
        check_amount($amount, $actual[$key] ?? null, $key);
    }
}

set_error_handler(static function (int $severity, string $message, string $file, int $line): bool {
    if (!(error_reporting() & $severity)) {
        return false;
    }
    throw new ErrorException($message, 0, $severity, $file, $line);
});

register_shutdown_function(static function (): void {
    if (!TestRun::$finished) {
        TestRun::fail('run', 'expected the run to finish, but it stopped early');
        echo 'Tests: ' . TestRun::$passed . ' passed, ' . TestRun::$failed . ' failed' . PHP_EOL;
        exit(1);
    }
});

require __DIR__ . '/stubs.php';

foreach (glob(__DIR__ . '/*Test.php') ?: [] as $testFile) {
    try {
        (static function (string $file): void {
            require $file;
        })($testFile);
    } catch (Throwable $e) {
        TestRun::fail(basename($testFile), get_class($e) . ': ' . $e->getMessage());
    }
}

if (TestRun::$passed + TestRun::$failed === 0) {
    echo 'FAIL run: expected at least one test, got none' . PHP_EOL;
}

TestRun::$finished = true;
echo 'Tests: ' . TestRun::$passed . ' passed, ' . TestRun::$failed . ' failed' . PHP_EOL;
exit(TestRun::$failed > 0 || TestRun::$passed === 0 ? 1 : 0);
