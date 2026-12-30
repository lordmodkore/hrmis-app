<?php
if (PHP_SAPI !== 'cli') { exit; }

$appDir = dirname(__DIR__) . '/backend/app';
$appFiles = [];

$iterator = new RecursiveIteratorIterator(
    new RecursiveDirectoryIterator($appDir, FilesystemIterator::SKIP_DOTS)
);
foreach ($iterator as $file) {
    if ($file->isFile() && $file->getExtension() === 'php') {
        $appFiles[] = $file->getPathname();
    }
}
sort($appFiles);

test('backend/app contains PHP files', function () use ($appFiles): void {
    check_same(true, count($appFiles) > 0, 'files found');
});

foreach ($appFiles as $path) {
    $relative = substr($path, strlen($appDir) + 1);

    test('load backend/app/' . $relative, function () use ($path, $relative): void {
        check_same(true, is_readable($path), 'readable');
        check_same('<?php', substr((string) file_get_contents($path), 0, 5), 'opening tag');

        require_once $path;

        $class = 'App\\' . str_replace('/', '\\', substr($relative, 0, -4));
        $defined = class_exists($class, false)
            || interface_exists($class, false)
            || trait_exists($class, false);
        check_same(true, $defined, $class . ' defined');
    });
}
