---
title: "Azure se quedó sin espacio. Dos veces en tres días."
excerpt: "Tenía cuota, permisos y el código listo. Lo que no había era sitio en la región. Qué hice, por qué terminé usando dos regiones y qué reviso ahora antes de elegir una."
date: 2027-01-01
topics: ["cloud", "automation"]
tags: ["Azure", "Terraform", "Container Apps", "AI Search"]
level: "Intermedio"
validated: "Azure, en eastus y eastus2, el 8 y el 10 de octubre de 2026"
art: capacity
draft: true
---

## La primera vez, insistir funcionó

El 8 de octubre de 2026 estaba armando un laboratorio en Azure: una API que responde preguntas sobre documentos. Iba a correr en Container Apps, un servicio que ejecuta contenedores sin que administres servidores. Pedí crear su entorno en la región `eastus` y Azure contestó:

```text
AKSCapacityHeavyUsage
AKS is experiencing heavy usage in region eastus
```

AKS es el Kubernetes de Azure. Yo no había pedido ninguno, pero Container Apps funciona encima de uno. Y en `eastus` no había sitio para otro más.

Lo intenté de nuevo y se creó, en 18 minutos. Lo anoté como un riesgo y seguí con lo mío.

## La segunda vez, ya no era mala suerte

Dos días después lancé la infraestructura completa con Terraform: 31 recursos. Se crearon 30. Falló el entorno de Container Apps, otra vez por falta de espacio:

```text
ManagedEnvironmentCapacityHeavyUsageError
```

Podía seguir insistiendo. Pero un proyecto que solo se despliega cuando la región tiene un buen día no es un proyecto que puedas volver a crear.

## Tener cuota no es tener sitio

Antes de empezar había revisado la cuota, y estaba bien. El problema es que la cuota responde otra pregunta:

- **La cuota** es cuánto te permite usar Azure. Es tu permiso para estacionar.
- **La capacidad** es si queda un lugar libre en ese momento.

Microsoft lo dice en su guía de Container Apps: pedir más cuota no arregla la falta de capacidad. Tampoco encontré una API que avise antes. Lo sabes cuando lo intentas.

Hay otro detalle en la guía de AKS. Cuando queda poco espacio, las suscripciones sin contrato empresarial (*Enterprise Agreement*) son las primeras en quedar limitadas. Un laboratorio personal va al final de la fila. No puedo confirmar que eso me pasara a mí, pero explica por qué a ti te puede fallar algo que en tu trabajo funciona.

## El recurso fantasma

Un despliegue que falla no siempre deja todo como estaba. Las dos veces quedó algo:

- La primera, un entorno en estado `Failed`.
- La segunda, el entorno **terminó de crearse solo**, después de que Terraform lo diera por perdido.

Terraform guarda una lista de lo que creó, que llama *estado*. Ese entorno existía en Azure, pero no en la lista. Terraform no lo iba a usar, ni a actualizar, ni a borrar. Tuve que borrarlo a mano, y el del primer día había tardado 29 minutos en irse.

Para ver si te quedó uno:

```bash
az containerapp env list \
  --query "[].{nombre:name, estado:properties.provisioningState}" \
  --output table
```

## Elegir otra región

Cambiar de región parece cambiar una palabra. Antes hay que comprobar que todo lo demás también exista allá. Esto comparé ese 10 de octubre:

| | eastus | eastus2 | westus |
|---|---|---|---|
| Los dos modelos de IA que usaba | sí | sí | sí |
| Precio de Azure OpenAI | igual | igual | igual |
| Precio de los registros, por GB | 2,30 USD | 2,76 USD | 2,99 USD |
| Distancia desde Lima | igual | igual | peor |

Otras cuatro regiones de Estados Unidos quedaron fuera porque les faltaba uno de los dos modelos. Ganó `eastus2`.

Nota lo que no está en la tabla: el espacio disponible. No tenía cómo saberlo.

## Y entonces se llenó la otra

En `eastus2`, el entorno de Container Apps se creó en 15 minutos. Parecía resuelto hasta que falló otra pieza: AI Search, el buscador, en su nivel gratuito. Dos veces seguidas.

```text
InsufficientResourcesAvailable
```

Me había ido de `eastus` porque no había sitio para una cosa, y en `eastus2` no había sitio para otra. ¿Dónde sabía que el buscador sí se creaba? En `eastus`.

Así que todo quedó en `eastus2`, menos el buscador. Lo acepté porque esa pieza no depende de mi red privada: solo necesita que la API se identifique. A cambio, cada búsqueda viaja entre dos regiones. No medí cuánto tiempo suma.

Una parte sí se podía sospechar. Microsoft publica una página con las regiones de AI Search, y hoy marca `East US 2` como región con mucha demanda, sin servicios nuevos en los niveles de pago dedicados. Esa nota no habla del nivel gratuito, y no sé si ya estaba en octubre. Lo que sí sé es que no la miré.

## Lo que dejé preparado

**La región es una variable, y la del buscador va aparte.** La próxima mudanza de esa pieza es cambiar un valor:

```hcl
variable "search_location" {
  description = "Región de AI Search. Puede ser distinta a la del resto."
  type        = string
  default     = "eastus"
}
```

**Lo que escasea se crea primero y no se borra.** El entorno vacío no me cuesta nada, así que espero una sola vez. Ojo: tenerlo creado no reserva espacio para crecer.

**Todo se puede destruir y volver a crear desde el pipeline.** Lo probé ese mismo día: 31 recursos borrados y 31 creados, sin pasos a mano.

## Qué no resuelve

Nada de esto garantiza espacio. Si `eastus2` se llena el día que necesite volver a crear algo, el plan es `westus`, y ese cambio no lo he probado.

Tampoco es alta disponibilidad. Tener una segunda región elegida te ahorra pensar con prisa, pero si la primera se cae, nadie se muda solo.

## Si te pasa mañana

1. Lee el código del error. Si dice *quota*, pide más cuota. Si dice *capacity*, *heavy usage* o *insufficient resources*, pedirla no sirve.
2. Espera a que termine el intento antes de lanzar otro, y deja más tiempo entre uno y el siguiente.
3. Busca recursos fantasma antes de volver a desplegar.
4. Ten elegida una segunda región, con sus modelos, su cuota y sus precios ya revisados.
5. Crea primero lo que puede faltar. Descubrirlo el día del lanzamiento sale más caro.

La nube no es infinita. Es la computadora de otra persona, y a veces está llena.

## Referencias

- [Errores de capacidad en Azure Container Apps](https://learn.microsoft.com/en-us/azure/container-apps/troubleshoot-environment-capacity)
- [El error AksCapacityHeavyUsage](https://learn.microsoft.com/en-us/troubleshoot/azure/azure-kubernetes/error-codes/akscapacityheavyusage-error)
- [Regiones de Azure AI Search](https://learn.microsoft.com/en-us/azure/search/search-region-support)
- [Qué hacer si una región de AI Search tiene mucha demanda](https://learn.microsoft.com/en-us/azure/search/search-region-capacity)
