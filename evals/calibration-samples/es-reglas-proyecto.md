# Reglas del proyecto

## Stack
- Aplicación móvil en Flutter 3 con Riverpod para el estado.
- Backend en Go 1.23 con chi y Postgres 16. Las migraciones están en `migrations/`; nunca edites una que ya se aplicó.
- Pruebas: `flutter test` para la app y `go test ./...` para el backend.

## Convenciones
- Valida cada entrada en el borde del handler y devuelve 400 con los errores.
- Los montos se guardan como enteros en centavos. No uses punto flotante para precios.
- Las fechas se guardan en UTC y se muestran en la zona horaria del usuario.
- Los textos que ve el usuario están en español; los logs y los nombres de variables, en inglés.
- No pongas credenciales en el código. La configuración se lee en `internal/config` y se valida al arrancar.

## Comandos
- `make dev` levanta el backend en el puerto 8080.
- `make test` corre todas las pruebas del backend.
- `make db-reset` borra y vuelve a crear la base local. Se pierden todos los datos locales.

## Antes de abrir un PR
1. `golangci-lint run` y `flutter analyze` pasan sin errores.
2. Todo comportamiento nuevo tiene una prueba que fallaba antes del cambio.
3. Ningún dato de cliente aparece en los logs.
