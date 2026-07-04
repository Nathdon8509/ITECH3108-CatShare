DROP DATABASE IF EXISTS catsharedb;
CREATE DATABASE catsharedb;

\c catsharedb

DROP USER IF EXISTS catsharedbuser;
CREATE USER catsharedbuser WITH PASSWORD 'catpassword';

CREATE TABLE users (
id SERIAL PRIMARY KEY,
username text,
password text,
catpoints integer
);

CREATE TABLE links (
id SERIAL PRIMARY KEY,
title text,
link text,
status_of_hidden boolean DEFAULT FALSE,
posting_user_id integer REFERENCES users (id)
);

CREATE TABLE ratings (
id SERIAL PRIMARY KEY,
rating integer,
link_id integer REFERENCES links (id),
rating_user_id integer REFERENCES users (id)
);

GRANT ALL PRIVILEGES ON users, ratings, links TO catsharedbuser;
GRANT USAGE ON SEQUENCE users_id_seq, ratings_id_seq, links_id_seq TO catsharedbuser;

INSERT INTO users (username, password, catpoints) VALUES ('bob', '$argon2id$v=19$m=65536,t=2,p=1$itRoIghM8TUv/tUsRRh8sQ$U5MT5tVCMOY1lTLiBbrnreMpwNmyeUDvuybmBOp9liY', 100);

INSERT INTO users (username, password, catpoints) VALUES ('sally', '$argon2id$v=19$m=65536,t=2,p=1$EgcIunZoACEye7Y0CSEVFw$fk25R74/NYzsBArFuQvbRnPWhuoi6inEPukITBYLZIs', 100);

INSERT INTO users (username, password, catpoints) VALUES ('david', '$argon2id$v=19$m=65536,t=2,p=1$mSDMHpQdsI+v2FnEMev6gA$/MMBESsPA9t0z4005zQrdxEvF2aZtULoidCWoloeaTg', 100);

INSERT INTO links (title, link, posting_user_id) VALUES ('wikipedia page', 'https://en.wikipedia.org/wiki/Cat', 1);


INSERT INTO links (title, link, posting_user_id) VALUES ('kitten wikipedia page', 'https://en.wikipedia.org/wiki/Kitten', 2);


INSERT INTO links (title, link, posting_user_id) VALUES ('natgeo page', 'https://www.nationalgeographic.com/animals/mammals/facts/domestic-cat', 3);


INSERT INTO links (title, link, posting_user_id) VALUES ('doco', 'https://www.pbs.org/wnet/nature/extraordinary-cats-introduction/2171/', 1);


INSERT INTO links (title, link, posting_user_id) VALUES ('history of cats', 'https://www.alleycat.org/resources/the-natural-history-of-the-cat/', 2);

-- Inserting to ratings
INSERT INTO ratings (rating, link_id, rating_user_id) VALUES (5, 1, 1);


INSERT INTO ratings (rating, link_id, rating_user_id) VALUES (4, 2, 2);


INSERT INTO ratings (rating, link_id, rating_user_id) VALUES (4, 3, 3);


INSERT INTO ratings (rating, link_id, rating_user_id) VALUES (3, 1, 2);


INSERT INTO ratings (rating, link_id, rating_user_id) VALUES (2, 2, 3);


INSERT INTO ratings (rating, link_id, rating_user_id) VALUES (2, 4, 1);


INSERT INTO ratings (rating, link_id, rating_user_id) VALUES (3, 3, 2);


INSERT INTO ratings (rating, link_id, rating_user_id) VALUES (4, 4, 3);


INSERT INTO ratings (rating, link_id, rating_user_id) VALUES (2, 1, 3);

-- Inserting another rating for link_id 3, rating_user_id 1
INSERT INTO ratings (rating, link_id, rating_user_id) VALUES (5, 3, 1);


