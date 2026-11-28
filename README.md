# Черкесск RP — этап 1

Browser-based 3D mobile role-play prototype built with Three.js.

## Запуск

### На iPhone через браузер

1. Откройте репозиторий в Safari.
2. Перейдите на ветку `stage-1-prototype`.
3. Откройте Settings → Pages.
4. В разделе Branch выберите `stage-1-prototype` и папку `/ (root)`.
5. Нажмите Save и дождитесь адреса вида:
   `https://s28852820-alt.github.io/cherkessk-rp/`
6. Откройте адрес в Safari на iPhone.

Локальный запуск: `python3 -m http.server 8080`, затем откройте `http://localhost:8080`.

## Управление

- Левый джойстик — движение.
- Кнопка «Бег» — ускорение.
- Кнопка «Камера» — переключение вида от третьего/первого лица.
- Проведите пальцем справа от персонажа — поворот камеры.
- Клавиатура: WASD/стрелки и Shift опционально.

## Реализовано

- Открытый центральный район с дорогами, зданиями и зеленью.
- Анимированный персонаж.
- Сенсорное управление и HUD.
- Mini-map.
- Third-person and first-person cameras.
- Responsive safe areas for iPhone.
