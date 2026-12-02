<?php

namespace App\Traits;

use App\Services\AuditLogger;
use Illuminate\Database\Eloquent\Model;

trait Auditable
{
    public static function bootAuditable(): void
    {
        static::created(function (Model $model) {
            if (self::shouldSkipAudit() || ! self::shouldAuditEvent($model, 'created')) {
                return;
            }

            AuditLogger::log(
                event: 'created',
                module: self::auditModule($model),
                description: 'Created ' . self::auditLabel($model),
                auditable: $model,
                oldValues: null,
                newValues: self::filterWatchedFields($model, $model->getAttributes()),
            );
        });

        static::updated(function (Model $model) {
            if (self::shouldSkipAudit() || ! self::shouldAuditEvent($model, 'updated')) {
                return;
            }

            $dirty = $model->getChanges();
            unset($dirty['updated_at'], $dirty['remember_token']);

            $watched = self::watchedFields($model);
            if ($watched !== null) {
                $dirty = array_intersect_key($dirty, array_flip($watched));
            }

            if ($dirty === []) {
                return;
            }

            $old = [];
            foreach (array_keys($dirty) as $key) {
                $old[$key] = $model->getOriginal($key);
            }

            AuditLogger::log(
                event: 'updated',
                module: self::auditModule($model),
                description: 'Updated ' . self::auditLabel($model),
                auditable: $model,
                oldValues: $old,
                newValues: $dirty,
            );
        });

        static::deleted(function (Model $model) {
            if (self::shouldSkipAudit() || ! self::shouldAuditEvent($model, 'deleted')) {
                return;
            }

            AuditLogger::log(
                event: 'deleted',
                module: self::auditModule($model),
                description: 'Deleted ' . self::auditLabel($model),
                auditable: $model,
                oldValues: self::filterWatchedFields($model, $model->getOriginal()),
                newValues: null,
            );
        });
    }

    private static function shouldSkipAudit(): bool
    {
        return app()->runningInConsole() && ! app()->runningUnitTests();
    }

    private static function shouldAuditEvent(Model $model, string $event): bool
    {
        if (method_exists($model, 'auditEvents')) {
            return in_array($event, $model->auditEvents(), true);
        }

        return true;
    }

    /**
     * @return list<string>|null
     */
    private static function watchedFields(Model $model): ?array
    {
        if (method_exists($model, 'auditWatchFields')) {
            return $model->auditWatchFields();
        }

        return null;
    }

    /**
     * @param  array<string, mixed>  $attributes
     * @return array<string, mixed>
     */
    private static function filterWatchedFields(Model $model, array $attributes): array
    {
        $watched = self::watchedFields($model);
        if ($watched === null) {
            return $attributes;
        }

        return array_intersect_key($attributes, array_flip($watched));
    }

    private static function auditModule(Model $model): string
    {
        if (method_exists($model, 'auditModuleName')) {
            return (string) $model->auditModuleName();
        }

        return $model->getTable();
    }

    private static function auditLabel(Model $model): string
    {
        $identifier = $model->getAttribute('title')
            ?? $model->getAttribute('models')
            ?? $model->getAttribute('reference_code')
            ?? $model->getAttribute('name')
            ?? $model->getAttribute('to_location')
            ?? $model->getAttribute('permission')
            ?? ('#' . $model->getKey());

        return class_basename($model) . " ({$identifier})";
    }
}
