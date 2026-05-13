--
-- PostgreSQL database dump
--

\restrict 36z2RijzW8BdvVxgbvUhn26vUHetoA1l6oXgbE1IjA0ZRDag4bMlse1fTtwi15a

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    type character varying(50) NOT NULL,
    station character varying(50) NOT NULL,
    is_active boolean DEFAULT true
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- Name: categories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.categories_id_seq OWNER TO postgres;

--
-- Name: categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.categories_id_seq OWNED BY public.categories.id;


--
-- Name: employees; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employees (
    id integer NOT NULL,
    user_id integer,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    phone character varying(20),
    salary numeric(10,2),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.employees OWNER TO postgres;

--
-- Name: employees_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employees_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employees_id_seq OWNER TO postgres;

--
-- Name: employees_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employees_id_seq OWNED BY public.employees.id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_items (
    id integer NOT NULL,
    order_id integer,
    product_id integer,
    quantity integer NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    status character varying(50) DEFAULT 'pending'::character varying,
    station character varying(50) NOT NULL,
    notes text
);


ALTER TABLE public.order_items OWNER TO postgres;

--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.order_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.order_items_id_seq OWNER TO postgres;

--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id integer NOT NULL,
    table_id integer,
    waiter_id integer,
    order_number character varying(20) NOT NULL,
    status character varying(50) DEFAULT 'pending'::character varying,
    total_amount numeric(10,2) DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    notes text DEFAULT ''::text
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.orders_id_seq OWNER TO postgres;

--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.products (
    id integer NOT NULL,
    category_id integer,
    name character varying(255) NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    cost_price numeric(10,2),
    is_available boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.products OWNER TO postgres;

--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.products_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.products_id_seq OWNER TO postgres;

--
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- Name: tables; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tables (
    id integer NOT NULL,
    table_number integer NOT NULL,
    capacity integer NOT NULL,
    status character varying(50) DEFAULT 'available'::character varying,
    location character varying(50)
);


ALTER TABLE public.tables OWNER TO postgres;

--
-- Name: tables_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tables_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tables_id_seq OWNER TO postgres;

--
-- Name: tables_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tables_id_seq OWNED BY public.tables.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    role character varying(50) NOT NULL,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: categories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories ALTER COLUMN id SET DEFAULT nextval('public.categories_id_seq'::regclass);


--
-- Name: employees id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees ALTER COLUMN id SET DEFAULT nextval('public.employees_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: products id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- Name: tables id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tables ALTER COLUMN id SET DEFAULT nextval('public.tables_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categories (id, name, type, station, is_active) FROM stdin;
1	Main Course	food	kitchen	t
2	Appetizers	food	kitchen	t
3	Soft Drinks	beverage	bar	t
4	Cocktails	beverage	bar	t
5	Desserts	dessert	kitchen	t
\.


--
-- Data for Name: employees; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employees (id, user_id, first_name, last_name, phone, salary, created_at) FROM stdin;
2	1	Admin	Owner	\N	\N	2026-04-13 10:36:26.293079
3	2	fred 	diego	0786964848	10000.00	2026-04-15 04:31:49.976336
4	3	ineza	gisa	0781111111	200000.00	2026-04-15 05:07:01.937107
5	14	gisa	son	07888899988	1000000.00	2026-05-02 06:47:06.342429
6	15	mr	id	0789004002	10000.00	2026-05-02 06:50:04.906132
7	16	ineza	gisa	12345678	200000.00	2026-05-02 06:55:00.198418
8	18	flex	ka	0788879796	5000.00	2026-05-02 06:58:10.50136
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_items (id, order_id, product_id, quantity, unit_price, status, station, notes) FROM stdin;
1	1	1	2	25.00	ready	kitchen	
2	2	7	1	1.56	ready	bar	
4	3	4	3	3.00	ready	bar	
3	3	1	1	25.00	ready	kitchen	
5	3	11	1	12.00	ready	kitchen	
8	4	4	1	3.00	ready	bar	
9	4	5	1	10.00	ready	bar	
6	4	1	1	25.00	ready	kitchen	
7	4	2	1	18.00	ready	kitchen	
10	5	1	1	25.00	ready	kitchen	
11	5	3	1	12.00	ready	kitchen	
12	5	4	1	3.00	ready	bar	
15	6	4	1	3.00	pending	bar	
16	6	5	8	10.00	pending	bar	
13	6	2	1	18.00	preparing	kitchen	
14	6	1	1	25.00	preparing	kitchen	
17	7	1	1	25.00	pending	kitchen	
18	7	2	1	18.00	pending	kitchen	
19	7	3	1	12.00	pending	kitchen	
20	7	4	3	3.00	pending	bar	hot1,cold2
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, table_id, waiter_id, order_number, status, total_amount, created_at, notes) FROM stdin;
3	3	\N	ORD-20260509-001	paid	46.00	2026-05-09 00:03:08.68026	
2	2	\N	ORD-20260503-001	paid	1.56	2026-05-03 07:28:55.685958	
1	1	2	ORD-20260416-001	paid	50.00	2026-04-16 03:41:41.965829	
4	5	\N	ORD-20260509-002	pending	56.00	2026-05-09 01:46:14.172804	
5	1	\N	ORD-20260509-003	paid	40.00	2026-05-09 01:58:55.791078	
6	2	\N	ORD-20260510-001	pending	126.00	2026-05-10 01:21:57.733911	
7	1	\N	ORD-20260510-002	paid	64.00	2026-05-10 01:38:25.298115	
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.products (id, category_id, name, description, price, cost_price, is_available, created_at) FROM stdin;
1	1	Grilled Steak	Premium beef with vegetables	25.00	12.00	t	2026-04-13 10:33:26.154777
2	1	Pasta Carbonara	Creamy pasta with bacon	18.00	8.00	t	2026-04-13 10:33:26.154777
3	2	Caesar Salad	Fresh salad with chicken	12.00	5.00	t	2026-04-13 10:33:26.154777
4	3	Coca Cola	Cold soft drink	3.00	1.00	t	2026-04-13 10:33:26.154777
5	4	Mojito	Fresh mint cocktail	10.00	3.00	t	2026-04-13 10:33:26.154777
6	5	Cheesecake	New York style	8.00	3.00	t	2026-04-13 10:33:26.154777
7	3	soda		1.56	\N	t	2026-04-15 05:04:30.268445
8	\N	soda		1.56	\N	t	2026-04-15 05:04:57.306995
9	1	Grilled Steak	Premium beef with vegetables	25.00	12.00	t	2026-04-16 02:16:42.146349
10	1	Pasta Carbonara	Creamy pasta with bacon	18.00	8.00	t	2026-04-16 02:16:42.146349
11	2	Caesar Salad	Fresh salad with chicken	12.00	5.00	t	2026-04-16 02:16:42.146349
12	3	Coca Cola	Cold soft drink	3.00	1.00	t	2026-04-16 02:16:42.146349
13	4	Mojito	Fresh mint cocktail	10.00	3.00	t	2026-04-16 02:16:42.146349
14	5	Cheesecake	New York style	8.00	3.00	t	2026-04-16 02:16:42.146349
15	3	soda		1.56	\N	t	2026-04-16 02:19:23.834729
16	3	soda		1.56	0.00	t	2026-04-16 02:29:44.064786
18	3	soda		18.00	0.00	t	2026-05-02 06:46:04.811361
19	\N	soda	mubimare	18.00	0.00	t	2026-05-02 06:56:19.28343
21	\N	soda	mubimare	18.00	19.00	t	2026-05-03 06:45:36.484501
22	\N	soda	mubimare	18.00	19.00	t	2026-05-03 06:50:46.65448
\.


--
-- Data for Name: tables; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tables (id, table_number, capacity, status, location) FROM stdin;
3	3	6	available	VIP Section
4	4	4	available	Main Hall
5	5	2	available	Window
2	2	2	occupied	Main Hall
1	1	4	occupied	Main Hall
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, email, password_hash, role, is_active, created_at) FROM stdin;
1	owner@restaurant.com	$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi	owner	t	2026-04-13 10:35:59.782454
2	diego@gmail.com	$2b$10$sB94ut3XrxfKQfUVGliaEO7LSCuImzG18P9J.wYle84erAMOkUtQS	cashier	t	2026-04-15 04:31:49.636026
3	gisa@gmail.com	$2b$10$Bw55nRnJy59mNxzL22msHeAlQixWT/.2s1nv90q9lE/QmS9L6lX6u	waiter	t	2026-04-15 05:07:01.902906
4	edison@gmail.com	$2b$10$W3jYdjjGYvqWM/NLyiGyP.CwREM3gc5BHFtL8EDJvGkUV.yGtS.gS	manager	t	2026-04-15 05:10:40.607419
14	mucunyi@gmail.com	$2b$10$D2QCzMjZaDjGgaC9cW3iTuvoC0ERh6JDLG1mso7y5DnxJiRWqbMc6	kitchen	t	2026-05-02 06:47:06.270778
15	mrid@gmail.com	$2b$10$g592mIu/2.Vib4D02jA/je3POHwH2BdeHU/BBJ0/bzPH28QPg2lOG	bar	t	2026-05-02 06:50:04.849063
16	damas@gmail.com	$2b$10$kE3j4xcxDyPjEIYwiyoTg.I3EEAXaUOQ9nhlRtpKna5f6Ty2YUV22	manager	t	2026-05-02 06:54:58.736251
18	flex@gmail.com	$2b$10$y9OyjIkvqJYbX/d0.KuLI.duWRRDV6RlLu7S3RR/zmT6kG2Jqhf8C	waiter	t	2026-05-02 06:58:10.446426
\.


--
-- Name: categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.categories_id_seq', 5, true);


--
-- Name: employees_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employees_id_seq', 8, true);


--
-- Name: order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_items_id_seq', 20, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.orders_id_seq', 7, true);


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.products_id_seq', 24, true);


--
-- Name: tables_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tables_id_seq', 5, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 18, true);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: employees employees_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_order_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_order_number_key UNIQUE (order_number);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: tables tables_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tables
    ADD CONSTRAINT tables_pkey PRIMARY KEY (id);


--
-- Name: tables tables_table_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tables
    ADD CONSTRAINT tables_table_number_key UNIQUE (table_number);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: employees employees_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id);


--
-- Name: order_items order_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: orders orders_table_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_table_id_fkey FOREIGN KEY (table_id) REFERENCES public.tables(id);


--
-- Name: orders orders_waiter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_waiter_id_fkey FOREIGN KEY (waiter_id) REFERENCES public.employees(id);


--
-- Name: products products_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id);


--
-- PostgreSQL database dump complete
--

\unrestrict 36z2RijzW8BdvVxgbvUhn26vUHetoA1l6oXgbE1IjA0ZRDag4bMlse1fTtwi15a

