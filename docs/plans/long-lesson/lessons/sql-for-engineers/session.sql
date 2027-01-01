-- Every query of the film, run on a real PostgreSQL. Usage: psql -f session.sql   (the shop and its people are invented)
\pset footer off
set timezone = 'UTC';
create table customers (id int primary key, name text, city text);
create table orders (id int primary key, customer_id int, total numeric);
create table items (order_id int, what text);
create table refunds (id int primary key, order_id int, asked date, paid date);
insert into customers values (1,'Ana','Lisbon'),(2,'Ben','Lisbon'),(3,'Cleo','Oslo'),(4,'Dan','Oslo');
insert into orders select g, 1 + (g % 3), 60 from generate_series(1,20) g;
insert into items select g, x from generate_series(1,20) g, unnest(array['shoes','laces']) x;
insert into refunds select n, n, d, d + w from (select row_number() over () n, date '2026-07-01' + (row_number() over ())::int d, w from unnest(array[1,1,2,2,2,2,3,3,4,20]) w) t;
insert into refunds select 10 + n, 10 + n, d, d + w from (select row_number() over () n, date '2026-08-10' + (row_number() over ())::int d, w from unnest(array[1,2,2,2,2,3,null,null,null,null]::int[]) w) t;
\echo the question of the boss
select extract(month from asked) as month, round(avg(paid - asked), 1) as days from refunds group by 1 order by 1;
\echo with everybody in it
select extract(month from asked) as month, count(*) as asked, count(paid) as paid, count(*) - count(paid) as waiting, round(avg(paid - asked), 1) as days, percentile_cont(0.5) within group (order by paid - asked) as middle from refunds group by 1 order by 1;
\echo null is not equal to null
select null = null as equal, null is null as missing;
\echo join
select c.city, count(*) as refunds from refunds r join orders o on o.id = r.order_id join customers c on c.id = o.customer_id group by c.city order by 2 desc;
\echo who never ordered
select c.name, count(o.id) as orders from customers c join orders o on o.customer_id = c.id group by c.name order by 1;
select c.name, count(o.id) as orders from customers c left join orders o on o.customer_id = c.id group by c.name order by 1;
\echo doubled
select sum(total) from orders; select sum(o.total) from orders o join items i on i.order_id = o.id;
\echo first refund of each customer
select name, asked, n from (select c.name, r.asked, row_number() over (partition by c.id order by r.asked) n from refunds r join orders o on o.id = r.order_id join customers c on c.id = o.customer_id) t where n = 1;
\echo ten million rows
create table big as select g as id, timestamp '2020-01-01' + random() * interval '2400 days' as asked, repeat('x', 60) as note from generate_series(1, 10000000) g; analyze big;
set max_parallel_workers_per_gather = 0;
explain (analyze, costs off) select count(*) from big where asked >= '2026-07-01' and asked < '2026-07-02';
explain (analyze, costs off) select count(*) from big where asked >= '2026-07-01' and asked < '2026-07-02';
create index on big (asked); analyze big;
explain (analyze, costs off) select count(*) from big where asked >= '2026-07-01' and asked < '2026-07-02';
explain (analyze, costs off) select count(*) from big where asked >= '2026-07-01' and asked < '2026-07-02';
select pg_size_pretty(pg_relation_size('big')) as table_size, pg_size_pretty(pg_relation_size('big_asked_idx')) as index_size;
