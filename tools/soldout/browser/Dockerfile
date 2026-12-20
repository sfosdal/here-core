FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
      chromium xvfb xauth socat fonts-liberation fonts-noto-color-emoji ca-certificates tzdata \
    && rm -rf /var/lib/apt/lists/*
ENV TZ=America/Los_Angeles
RUN useradd -m -s /bin/bash browse
COPY --chmod=755 start.sh /usr/local/bin/start.sh
USER browse
WORKDIR /home/browse
EXPOSE 9222
CMD ["/usr/local/bin/start.sh"]
