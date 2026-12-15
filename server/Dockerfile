# Baut ein statisches Programm und legt nur dieses in ein leeres Image: keine Shell, keine Werkzeuge.
FROM rust:1-alpine AS bau
WORKDIR /bau
COPY Cargo.toml Cargo.lock ./
COPY src ./src
RUN cargo test --release --locked && cargo build --release --locked

FROM scratch
COPY --from=bau /bau/target/release/pegel-server /pegel-server
USER 65534:65534
ENTRYPOINT ["/pegel-server"]
