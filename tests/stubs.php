<?php
if (PHP_SAPI !== 'cli') { exit; }

spl_autoload_register(static function (string $class): void {
    if (!str_starts_with($class, 'App\\')) {
        return;
    }

    $file = dirname(__DIR__) . '/backend/app/' . str_replace('\\', '/', substr($class, 4)) . '.php';
    if (is_file($file)) {
        require_once $file;
    }
});

abstract class ModelStandIn
{
    protected $attributes = [];

    public function __construct(array $attributes = [])
    {
        $this->attributes = $attributes;
    }

    public function __get($key)
    {
        return $this->attributes[$key] ?? null;
    }
}

class AuthUserStandIn extends ModelStandIn
{
}

abstract class ServiceProviderStandIn
{
}

trait HasFactoryStandIn
{
}

trait SoftDeletesStandIn
{
}

trait NotifiableStandIn
{
}

trait HasApiTokensStandIn
{
}

trait HasRolesStandIn
{
}

class_alias(ModelStandIn::class, 'Illuminate\Database\Eloquent\Model');
class_alias(AuthUserStandIn::class, 'Illuminate\Foundation\Auth\User');
class_alias(ServiceProviderStandIn::class, 'Illuminate\Support\ServiceProvider');
class_alias(HasFactoryStandIn::class, 'Illuminate\Database\Eloquent\Factories\HasFactory');
class_alias(SoftDeletesStandIn::class, 'Illuminate\Database\Eloquent\SoftDeletes');
class_alias(NotifiableStandIn::class, 'Illuminate\Notifications\Notifiable');
class_alias(HasApiTokensStandIn::class, 'Laravel\Sanctum\HasApiTokens');
class_alias(HasRolesStandIn::class, 'Spatie\Permission\Traits\HasRoles');
