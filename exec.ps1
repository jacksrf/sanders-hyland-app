docker build --rm -t sanders-hyland-contractor-app .
docker run --init -p 3002:3002 -it sanders-hyland-contractor-app