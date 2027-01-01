## La pregunta

Cuando cada equipo inventa su pipeline, su monitoreo y su forma de desplegar, el mismo trabajo se hace varias veces. ¿Puede un formulario entregar un microservicio con todo eso resuelto?

Lo armé para mi charla de KCD Lima 2026. En este mundo, a ese camino ya preparado se le llama *golden path*.

## Qué armé

Todo vivía en AWS y se creaba con Terraform. Tenía dos partes.

**Una máquina con las herramientas**, cada una en su contenedor:

- **Backstage**, el portal. Es un proyecto de código abierto que nació en Spotify.
- **SonarQube**, que revisa la calidad del código.
- **Grafana**, con Prometheus para las métricas, Loki para los registros y Tempo para las trazas. Una traza es el recorrido de una petición por los servicios.
- **PostgreSQL**, la base de datos que usaban Backstage y SonarQube.

**Un clúster de Kubernetes** (Amazon EKS) donde corrían los microservicios. Ahí estaba también Argo CD, que compara lo que dice Git con lo que hay en el clúster y corrige la diferencia.

Para entrar a AWS, los pipelines de GitHub usaban OIDC: piden un permiso temporal en cada ejecución, así que no hay una clave de AWS guardada que alguien pueda robar.

## Qué pasaba al enviar el formulario

Backstage hacía cinco cosas, en este orden:

1. Generaba el código a partir de una plantilla: una aplicación en Java con Spring Boot, su Dockerfile y su documentación.
2. Creaba el repositorio en GitHub.
3. Guardaba en ese repositorio las claves que necesitaba su pipeline.
4. Creaba la rama `develop`, y eso disparaba el primer despliegue.
5. Registraba el servicio en el catálogo, con su equipo dueño.

De ahí en adelante trabajaba el pipeline: compilar, probar, revisar con SonarQube, publicar la imagen y dejar que Argo CD la desplegara. El tablero de Grafana era uno solo para todos los servicios y se filtraba por nombre, así que un servicio nuevo ya tenía el suyo.

## Lo que salió mal

**El portal parecía vivo y no lo estaba.** El script de instalación leía la configuración con esta expresión regular:

```bash
# antes
grep -E '^[A-Z_]+=.'

# después
grep -E '^[A-Z_][A-Z0-9_]*=.'
```

La primera acepta letras y guiones bajos, pero no números. `K8S_URL` lleva un 8, así que se la saltaba y quedaba vacía. Con esa dirección vacía fallaba la conexión a Kubernetes y el catálogo dejaba de actualizarse. Lo malo es que la web respondía y la revisión de salud decía que todo estaba bien.

**Instalar por segunda vez rompía la base de datos.** El script cambiaba el dueño de todos los archivos de la carpeta, incluidos los de PostgreSQL. La primera vez no pasaba nada, porque la carpeta estaba vacía. La segunda, PostgreSQL ya no podía leer sus propios datos. Ahora el script solo toca las carpetas vacías.

**El tablero decía "No data" con los datos ahí.** La consulta de trazas devolvía veinte resultados y el panel no mostraba ninguno. El tipo de panel que elegí dibuja una sola traza, no una lista. Lo cambié por una tabla.

**Las trazas desaparecían en una hora.** Era el tiempo que yo había configurado. Lo subí a 72 horas.

## Lo que aprendí

Que un servicio responda no significa que funcione. La revisión de salud miraba si la web contestaba, no si el catálogo seguía trabajando.

Y un script de instalación se prueba dos veces seguidas. La primera solo demuestra que funciona en una máquina vacía.

## Qué no resuelve

Todas las herramientas estaban en una sola máquina: si se caía, se caían juntas. Para una demo alcanza; para equipos reales, no.

Tampoco medí cuánto tiempo le ahorra a un equipo. Para saberlo hace falta un equipo usándolo.
