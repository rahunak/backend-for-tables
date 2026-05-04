Backend API: Имеет seed скрипт, постман коллекцию для тестирования API.

Запуск:
Разработка: docker-compose -f docker-compose.dev.yml up  
Прод: docker-compose up

После старта можно залить тестовые данные:
docker exec -it game_tables_app_dev npm run db:seed

Если нужно запускать БЕЗ докера, тогда нужен .env:
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev