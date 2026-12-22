{{ $heading ?? ($subjectLine ?? 'Bismillah Automobile') }}
============================================================

@foreach (($plainLines ?? []) as $line)
{{ $line }}
@endforeach

@if (! empty($actionUrl))
{{ $actionLabel ?? 'Open Link' }}: {{ $actionUrl }}
@endif

------------------------------------------------------------
{{ $brand['appName'] ?? 'Bismillah Automobile' }} · Sky Net Rent A Car
{{ $brand['location'] ?? 'Porabari Bazar, Gazipur' }}
Workshop: {{ $brand['workshopPhone'] ?? '01723-955460' }} | Rental: {{ $brand['rentalPhone'] ?? '01946-949100' }}
