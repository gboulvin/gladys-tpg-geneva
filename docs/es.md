# tpg Geneva

Próximas salidas de tranvía y autobús de la red tpg en Ginebra (Suiza), para las paradas que elija.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **tpg Geneva** y pulse **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Solicite una clave de API gratuita en [tpg open data](https://opendata.tpg.ch) y abra la pestaña **Configuración**:

- **Clave de API de tpg**: su clave.
- **Códigos de parada**: códigos de parada de tpg separados por comas (p. ej. `CVIN, MAIL`).
- **Umbral de alerta**: minutos antes de la salida en los que se activa el disparador `departure_soon` (5 por defecto).
- **Intervalo de actualización**: segundos entre dos lecturas (mínimo 60).

El botón **Probar la conexión** comprueba la clave y la primera parada. El servicio solo cubre Suiza y requiere Internet (nube).

## Uso

Cada parada es un dispositivo de la pestaña Descubrimiento, con tres características: minutos hasta la próxima salida, minutos hasta la siguiente y la próxima línea con su destino.

## Escenas y paneles

- **Disparador `Salida inminente`**: se activa una vez cuando la próxima salida de una parada está bajo el umbral de alerta. Filtros: parada y línea; variables: parada, línea, destino, minutos.
- **Acción `Obtener la próxima salida`**: lee una parada en directo (opcionalmente una línea); salidas: encontrada, minutos, línea, destino.
- **Widget `Próximas salidas`**: una fila por parada con la próxima línea y su espera, y un botón de actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-tpg-geneva/issues).
