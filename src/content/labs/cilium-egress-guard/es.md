## La pregunta

Un agente de IA elige a dónde conectarse mientras corre. Nadie escribió esa lista de destinos antes de desplegarlo. ¿La red de Kubernetes puede dejarlo llegar a un solo sitio y a ninguno más?

También quería ver la respuesta en los registros de la red. Un error en la terminal puede tener muchas causas; un registro que dice "bloqueado por una política" tiene una.

## Qué armé

Todo corre en una computadora, dentro de Docker. Son cuatro piezas:

- **kind** crea un clúster de Kubernetes usando contenedores como si fueran servidores. El mío tiene un nodo de control y dos de trabajo.
- **Cilium** es la red del clúster: conecta los pods y decide qué tráfico pasa.
- **Hubble** viene con Cilium y muestra cada conexión, con su destino y si se permitió.
- **El agente** es un contenedor pequeño con un script que llama al sitio que le pidas. No lleva un modelo de IA, porque a la red le da igual quién eligió la dirección.

Elegí kind y no k3d, otra opción parecida, porque la documentación de Cilium tiene una guía para kind y basta con dos líneas para apagar la red que trae:

```yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
  - role: worker
networking:
  disableDefaultCNI: true
  kubeProxyMode: "none"
```

Sin red, los nodos aparecen como `NotReady` hasta que se instala Cilium. Es lo esperado.

```bash
cilium install \
  --version 1.20.1 \
  --set kubeProxyReplacement=true \
  --set dnsproxy.enabled=true \
  --set hubble.enabled=true \
  --set hubble.relay.enabled=true \
  --set hubble.ui.enabled=true
```

## Cómo lo probé

El agente llama a dos sitios públicos: `httpbin.org`, el que quiero permitir, y `wttr.in`, el que quiero bloquear. Repetí las dos llamadas en cuatro momentos: sin reglas, con todo cerrado, con el DNS abierto y con un solo dominio permitido.

En cada momento, un script aplica la regla, hace las llamadas y guarda en un archivo lo que vio Hubble. Otro script devuelve el clúster al punto de partida: en mi última medición tardó 14 segundos. Eso importa cuando lo vas a mostrar en vivo.

## Qué pasó

1. **Sin reglas**, los dos sitios respondieron.
2. **Con todo cerrado**, el agente no llegó ni a intentarlo: también se cerró el DNS, así que no pudo averiguar la dirección de ningún sitio.
3. **Con el DNS abierto**, averiguó las direcciones y la red bloqueó las dos conexiones.
4. **Con un dominio permitido**, `httpbin.org` respondió y `wttr.in` siguió bloqueado.

La respuesta es sí, se puede. Las tres políticas, explicadas una por una, están en [el artículo](/es/blog/egress-cilium/).

## Lo que salió mal

**La primera regla no bloqueaba nada.** Escribí "cerrar todo" como una política de Cilium con la lista de salidas vacía (`egress: []`). Cilium 1.20 la considera inválida y no la aplica. No hubo ningún error a la vista: había que mirar la columna `VALID`, que decía `False`. La captura de las 19:35 (UTC) se llama "default deny" (cerrar todo) y no tiene ni un bloqueo. La cambié por una `NetworkPolicy` estándar de Kubernetes y en la captura de las 20:10 ya hay 24.

**La instalación fallaba por impaciente.** La primera vez se descargan unos 400 MB de imágenes. El comando esperaba cinco minutos, se rendía y avisaba de un error, aunque todo terminaba de levantar después. Ahora espera hasta quince.

**Un índice viejo de Helm detenía la instalación.** Cilium usa Helm por dentro. Si tu computadora recuerda un repositorio de Helm que ya no existe, la instalación falla sin decir por qué. Se arregla con `helm repo update` antes de empezar.

**Hubble rechazaba la conexión.** Su herramienta de terminal necesita un túnel hacia el clúster (`port-forward`), y mis scripts daban por hecho que ya estaba abierto. Ahora cada script abre el suyo y lo cierra al terminar.

## Qué no resuelve

La regla decide a dónde se conecta el programa, no qué hace ahí. Permitir `api.github.com` permite cualquier repositorio al que alcance su token.

Además, es un laboratorio con un solo agente simulado y dos sitios. No medí qué pasa con cientos de dominios ni con mucho tráfico.
