CREATE TABLE menu_items (id BIGSERIAL PRIMARY KEY, restaurant_id BIGINT NOT NULL, name VARCHAR(120) NOT NULL, description VARCHAR(500), price NUMERIC(10,2) NOT NULL, available BOOLEAN NOT NULL DEFAULT TRUE);
CREATE INDEX idx_menu_items_restaurant ON menu_items (restaurant_id);
