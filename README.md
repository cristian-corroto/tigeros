<div align="center">

<img src="assets/banner.webp" alt="TigerOS: optimizador de Windows para jugar" width="100%">

<br>

**Optimiza Windows 10 y 11 para jugar sabiendo siempre qué se ha cambiado, y deshazlo cuando quieras.**

<br>

![Windows 10 · 11](https://img.shields.io/badge/Windows-10%20%C2%B7%2011-0F1318?style=for-the-badge&labelColor=4CC9F0)
![.NET 10](https://img.shields.io/badge/.NET-10-0F1318?style=for-the-badge&logo=dotnet&logoColor=B49BFF)
![C# · WPF](https://img.shields.io/badge/C%23-WPF-0F1318?style=for-the-badge&labelColor=FF7A1A)
![Pruebas](https://img.shields.io/badge/pruebas-1.300%2B-0F1318?style=for-the-badge&labelColor=4FD18B)
![Estado](https://img.shields.io/badge/estado-en%20pruebas-0F1318?style=for-the-badge&labelColor=6B7685)

<br>

### [🌐 tigeros.cristiancorroto.com](https://tigeros.cristiancorroto.com)

<sub>La app · <a href="#la-app">README de la app</a> &nbsp;|&nbsp; La web · <a href="web/README.md">README de la web</a></sub>

</div>

---

## En 45 segundos

<table>
<tr>
<td width="42%" align="center" valign="middle">
<a href="https://cristiancorroto.com/proyectos/tigeros"><img src="assets/video.webp" alt="Ver el vídeo de TigerOS" width="300"></a>
<br><sub>▶ Ver el vídeo (se abre en mi portfolio)</sub>
</td>
<td width="58%" valign="middle">

TigerOS es una aplicación de escritorio que **baja procesos, servicios y carga de CPU** en Windows para que el PC rinda más en juegos.

Lo que la diferencia no es cuánto toca, sino **cómo**:

- 🎚️ **Tres niveles**: Básico, Avanzado y Extremo, con 171 ajustes.
- 🔍 **Sin letra pequeña**: antes de aplicar, cada ajuste dice qué toca y qué pierdes.
- 🎮 **Al jugar**: aparta el segundo plano solo mientras hay un juego abierto.
- 📏 **Mide**: banco de pruebas con PresentMon, antes y después, en tu PC.
- ↩️ **Todo se deshace**: cada cambio queda apuntado con su estado anterior.

Probada en varios PCs reales: **más FPS y menos input lag**.

</td>
</tr>
</table>

<div align="center">
<img src="assets/vista-previa.webp" alt="Vista previa animada de TigerOS" width="320">
</div>

---

## La app

<img src="assets/capturas/inicio.webp" alt="Inicio: el PC en directo" width="100%">
<p align="center"><sub><b>Inicio</b> · temperaturas, carga por hilo, memoria y procesos en segundo plano, en directo.</sub></p>

<table>
<tr>
<td width="50%"><img src="assets/capturas/optimizar-extremo.webp" alt="Optimizar, nivel Extremo"><br><sub><b>Optimizar</b> · tres niveles; cada ajuste avisa de lo que se pierde y de si pide reinicio.</sub></td>
<td width="50%"><img src="assets/capturas/que-toca.webp" alt="Qué toca cada ajuste"><br><sub><b>Qué toca</b> · las acciones exactas de cada ajuste: registro, servicios, tareas y configuración.</sub></td>
</tr>
<tr>
<td><img src="assets/capturas/al-jugar.webp" alt="Al jugar"><br><sub><b>Al jugar</b> · actúa solo con un juego abierto; al cerrarlo, todo vuelve a como estaba.</sub></td>
<td><img src="assets/capturas/competitivo.webp" alt="Competitivo"><br><sub><b>Competitivo</b> · perfiles para VALORANT y Fortnite, comparados con los ajustes reales del juego.</sub></td>
</tr>
<tr>
<td><img src="assets/capturas/medir.webp" alt="Medir"><br><sub><b>Medir</b> · pasadas antes y después en la misma escena; sin datos suficientes, no hay veredicto.</sub></td>
<td><img src="assets/capturas/historial.webp" alt="Historial"><br><sub><b>Historial</b> · cada cambio con su hora, lo que cambió y su botón de deshacer.</sub></td>
</tr>
<tr>
<td><img src="assets/capturas/latencia.webp" alt="Latencia"><br><sub><b>Latencia</b> · la cadena completa, de la RAM al monitor: qué está bien y qué se puede mejorar.</sub></td>
<td><img src="assets/capturas/herramientas.webp" alt="Herramientas"><br><sub><b>Herramientas</b> · pruebas de ratón y red, y un catálogo de utilidades con su fuente.</sub></td>
</tr>
</table>

---

## La web

<a href="https://tigeros.cristiancorroto.com"><img src="assets/web/d.webp" alt="Portada de la web de TigerOS" width="100%"></a>

<table>
<tr>
<td width="50%"><img src="assets/web/aj.webp" alt="Sección Al jugar de la web"><br><sub><b>Al jugar</b> · las nueve acciones se encienden como en la app.</sub></td>
<td width="50%"><img src="assets/web/lic.webp" alt="Licencias de la web"><br><sub><b>Licencias</b> · pago único, pase de un día y segundo PC.</sub></td>
</tr>
</table>

Web propia, sin frameworks: HTML, CSS y JavaScript. Todos los detalles en el **[README de la web](web/README.md)**.

---

## Cómo funciona por dentro

```mermaid
%%{init: {"theme": "base", "themeVariables": {"primaryColor": "#0F1318", "primaryTextColor": "#EEF1F5", "primaryBorderColor": "#FF7A1A", "lineColor": "#FF7A1A", "clusterBkg": "#07090C", "clusterBorder": "#354050", "titleColor": "#9AA4B2", "fontSize": "15px"}}}%%
flowchart TB
    UI["Interfaz WPF · 11 páginas"]

    subgraph Core["TigerOS.Core"]
        Catalogo["Catálogo JSON<br/>171 ajustes con su evidencia"] --> Motor["Motor<br/>aplica · comprueba · revierte"]
        Motor --> Ejecutores["Ejecutores<br/>registro · servicios · tareas · energía · apps"]
        Motor --> Diario["Diario y copias<br/>estado previo de cada cambio"]
        Sensores["Sensores<br/>LibreHardwareMonitor · NVML · PDH"]
        Medicion["Medición<br/>PresentMon + estadística"]
        Conocimiento["Conocimiento versionado<br/>VALORANT · Fortnite · drivers"]
    end

    UI --> Motor
    UI --> Sensores
    UI --> Medicion
    UI --> Conocimiento
    Diario --> Historial["Historial<br/>deshacer por ajuste"]
    Diario --> Restaurar["TigerOS-Restaurar.cmd<br/>plan B en texto plano"]
```

### Decisiones de ingeniería

| Principio | Cómo se cumple |
|---|---|
| **Reversible por diseño** | Antes de escribir nada guarda el valor original; después comprueba que el cambio quedó hecho. Si una pasada falla a medias, vuelve atrás. |
| **Plan B sin la app** | Un fichero `.cmd` de texto plano restaura el PC aunque el ejecutable no abra. |
| **Solo vías oficiales** | Nunca toma posesión de claves ni usa TrustedInstaller. Si Windows protege algo (por ejemplo, con la protección contra alteraciones), lo respeta y avisa. |
| **No toca el juego** | Ni el proceso del juego ni su antitrampas. |
| **Mide en lugar de prometer** | Captura con PresentMon y compara antes y después con estadística. Con pocos datos responde «no se puede saber». |
| **Ligera mientras juegas** | Sin animaciones en segundo plano: unos 5 MB de RAM minimizada o jugando. |
| **Sin permisos, solo lectura** | Abierta sin administrador, enseña datos pero no cambia nada. |
| **Acceso por clave** | Claves firmadas con ECDSA (P-256), con caducidad opcional o atadas a un PC, y autocomprobación de integridad del ejecutable. |

## En cifras

| Concepto | Valor |
|---|---|
| Ajustes en el catálogo | **171**, repartidos en 3 niveles |
| Páginas | **11** |
| Código | **~32.000 líneas** de C# y XAML |
| Pruebas automáticas | **más de 1.300** (xUnit), todas sin permisos de administrador |
| Sistemas | Windows 10 y 11 · NVIDIA y AMD |
| Distribución | un único `.exe` portable y firmado |

## Tecnologías

**C#** · **.NET 10** · **WPF** · LibreHardwareMonitor · NVML · PDH · PresentMon · xUnit

## Estado

Disponible con clave: precios, compra y soporte en **[tigeros.cristiancorroto.com](https://tigeros.cristiancorroto.com)**. **Sin descarga pública**; el código fuente es privado.

## Autor

Diseñada y desarrollada por **Cristian Corroto**, con apoyo de IA en el código y en la investigación de cada ajuste de Windows. Yo decidí qué tenía que hacer y cómo controlar cada cambio, y la probé nivel a nivel en PCs reales.

[Web de TigerOS](https://tigeros.cristiancorroto.com) · [Portfolio](https://cristiancorroto.com) · [LinkedIn](https://www.linkedin.com/in/cristian-corroto)

---

<sub>© 2026 Cristian Corroto. Todos los derechos reservados. Windows es una marca de Microsoft; VALORANT, de Riot Games; Fortnite, de Epic Games. TigerOS no está afiliado a ninguna de ellas.</sub>
