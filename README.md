<div align="center">

# Simulación de Sistema Oscilatorio

Simulador web interactivo de un **oscilador armónico simple** (masa y resorte sin fricción), hecho en HTML, CSS y JavaScript. Muestra la masa oscilando en tiempo real, grafica cómo evolucionan las variables físicas y permite cambiar los parámetros para ver su efecto al instante.

[![Ver sitio](https://img.shields.io/badge/Ver_sitio-simulacion--dig-3D5CE0?style=for-the-badge&logo=vercel&logoColor=white)](https://simulacion-dig.vercel.app)

![HTML5](https://img.shields.io/badge/HTML5-0D233A?style=for-the-badge&logo=html5&logoColor=E34F26)
![CSS3](https://img.shields.io/badge/CSS3-0D233A?style=for-the-badge&logo=css3&logoColor=1572B6)
![JavaScript](https://img.shields.io/badge/JavaScript-0D233A?style=for-the-badge&logo=javascript&logoColor=F7DF1E)
![Chart.js](https://img.shields.io/badge/Chart.js-0D233A?style=for-the-badge&logo=chartdotjs&logoColor=FF6384)

</div>

![Simulador](assets/captura-principal.png)

---

## ¿Qué es un oscilador armónico simple?

Es un sistema formado por una masa unida a un resorte ideal. Cuando la masa se separa de su posición de equilibrio, el resorte ejerce una fuerza restauradora proporcional a la elongación (ley de Hooke) y la masa oscila de forma periódica. Sin fricción, la energía total se conserva: solo se intercambia entre energía cinética y potencial.

### Fórmulas utilizadas

| Magnitud | Fórmula |
|---|---|
| Elongación | `x(t) = x₀ cos(ωt) + (v₀/ω) sen(ωt)` |
| Velocidad | `v(t) = −x₀ ω sen(ωt) + v₀ cos(ωt)` |
| Aceleración | `a(t) = −(k/m) · x(t)` |
| Fuerza | `F(t) = −k · x(t)` |
| Energía cinética | `Ec(t) = ½ m v(t)²` |
| Energía potencial | `Ep(t) = ½ k x(t)²` |
| Energía total (constante) | `Et = ½ m v₀² + ½ k x₀²` |
| Frecuencia angular | `ω = √(k/m)` |
| Frecuencia y período | `f = ω / 2π`, `T = 2π / ω` |
| Amplitud | `A = √(x₀² + (v₀/ω)²)` |
| Fase inicial | `φ = atan2(−v₀/ω, x₀)`, de modo que `x(t) = A cos(ωt + φ)` |

---

## Características

- **Animación de la masa y el resorte**, sincronizada con la simulación, con la posición de equilibrio marcada.
- **Gráficos en tiempo real** de elongación, velocidad, aceleración, fuerza y energía (cinética, potencial y total) con Chart.js.
- **Controles con deslizador y campo numérico** para la masa, la constante del resorte, la elongación inicial y la velocidad inicial. Los valores inválidos (por ejemplo, masa 0) se avisan sin romper la simulación.
- **Parámetros calculados**: ω, f, T, A, φ y Et.
- **Valores máximos y actuales** debajo de cada gráfico.
- **Iniciar, pausar, continuar y reiniciar** la simulación.
- **Modo claro y oscuro**, que también se aplica a los gráficos y se recuerda al volver.
- **Diseño responsive** para computadora y teléfono.

![Gráficos](assets/captura-graficos.png)

<p align="center">
  <img src="assets/captura-oscuro.png" alt="Modo oscuro" width="62%">
  <img src="assets/captura-movil.png" alt="Versión para teléfono" width="22%">
</p>

---

## Uso

1. Ajusta la masa, la constante del resorte y las condiciones iniciales con los deslizadores o escribiendo el valor.
2. Pulsa **Iniciar** para ver oscilar la masa y dibujarse los gráficos. Puedes pausar, continuar o reiniciar en cualquier momento.
3. Observa cómo cambian el período, la amplitud y las energías con cada parámetro.

Para correrlo en local, abre `index.html` en el navegador.

---

## Tecnologías

- HTML5, CSS3 y JavaScript
- [Chart.js](https://www.chartjs.org/) para los gráficos

---

## Autor

Desarrollado por **Sneider Araque** · 7mo semestre, 2024 (Simulación Digital).

[![GitHub](https://img.shields.io/badge/GitHub-Sneider22-0D233A?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Sneider22)
