--
-- PostgreSQL database dump
--

\restrict wtuW2eCD4XfPNMdkfMX6qL8DwSKp5sglj1l8eR4hCThZh2LkEvdxAOCtMau1kIB

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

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
-- Name: amcs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.amcs (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(50) NOT NULL,
    website_url character varying(255),
    logo_url character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.amcs OWNER TO postgres;

--
-- Name: amcs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.amcs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.amcs_id_seq OWNER TO postgres;

--
-- Name: amcs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.amcs_id_seq OWNED BY public.amcs.id;


--
-- Name: batch_sync_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.batch_sync_logs (
    id integer NOT NULL,
    mutual_fund_id integer,
    holding_date date NOT NULL,
    status character varying(30) NOT NULL,
    records_processed integer DEFAULT 0,
    source_info character varying(255),
    error_message text,
    started_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    completed_at timestamp with time zone
);


ALTER TABLE public.batch_sync_logs OWNER TO postgres;

--
-- Name: batch_sync_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.batch_sync_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.batch_sync_logs_id_seq OWNER TO postgres;

--
-- Name: batch_sync_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.batch_sync_logs_id_seq OWNED BY public.batch_sync_logs.id;


--
-- Name: fund_holdings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.fund_holdings (
    id bigint NOT NULL,
    mutual_fund_id integer NOT NULL,
    security_id integer NOT NULL,
    holding_date date NOT NULL,
    quantity numeric(18,2),
    market_value_in_inr numeric(15,2),
    weight_percentage numeric(6,3) NOT NULL,
    rating character varying(50),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.fund_holdings OWNER TO postgres;

--
-- Name: fund_holdings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.fund_holdings_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.fund_holdings_id_seq OWNER TO postgres;

--
-- Name: fund_holdings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.fund_holdings_id_seq OWNED BY public.fund_holdings.id;


--
-- Name: mutual_funds; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.mutual_funds (
    id integer NOT NULL,
    amc_id integer NOT NULL,
    scheme_code character varying(20) NOT NULL,
    scheme_name character varying(255) NOT NULL,
    category character varying(100) NOT NULL,
    plan_type character varying(20) DEFAULT 'Direct'::character varying,
    option_type character varying(20) DEFAULT 'Growth'::character varying,
    expense_ratio numeric(5,2),
    latest_nav numeric(16,4),
    nav_date date,
    fund_manager character varying(255),
    exit_load text,
    benchmark character varying(150),
    risk_level character varying(50),
    aum_crores numeric(12,2),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.mutual_funds OWNER TO postgres;

--
-- Name: mutual_funds_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.mutual_funds_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.mutual_funds_id_seq OWNER TO postgres;

--
-- Name: mutual_funds_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.mutual_funds_id_seq OWNED BY public.mutual_funds.id;


--
-- Name: securities; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.securities (
    id integer NOT NULL,
    isin character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    ticker character varying(30),
    asset_type character varying(30) NOT NULL,
    sector character varying(100),
    market_cap_category character varying(30),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.securities OWNER TO postgres;

--
-- Name: securities_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.securities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.securities_id_seq OWNER TO postgres;

--
-- Name: securities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.securities_id_seq OWNED BY public.securities.id;


--
-- Name: amcs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.amcs ALTER COLUMN id SET DEFAULT nextval('public.amcs_id_seq'::regclass);


--
-- Name: batch_sync_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.batch_sync_logs ALTER COLUMN id SET DEFAULT nextval('public.batch_sync_logs_id_seq'::regclass);


--
-- Name: fund_holdings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fund_holdings ALTER COLUMN id SET DEFAULT nextval('public.fund_holdings_id_seq'::regclass);


--
-- Name: mutual_funds id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.mutual_funds ALTER COLUMN id SET DEFAULT nextval('public.mutual_funds_id_seq'::regclass);


--
-- Name: securities id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.securities ALTER COLUMN id SET DEFAULT nextval('public.securities_id_seq'::regclass);


--
-- Data for Name: amcs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.amcs (id, name, code, website_url, logo_url, created_at, updated_at) FROM stdin;
54	Sundaram Mutual Fund	sundaram-mf	https://www.sundaram-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
55	Tata Mutual Fund	tata-mf	https://www.tata-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
56	Trust Mutual Fund	trust-mf	https://www.trust-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
57	Union Mutual Fund	union-mf	https://www.union-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
58	Bank of India Mutual Fund	bank-of-india-mf	https://www.bank-of-india-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
59	Quantum Mutual Fund	quantum-mf	https://www.quantum-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
60	Bajaj Finserv Mutual Fund	bajaj-finserv-mf	https://www.bajaj-finserv-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
61	quant Mutual Fund	quant-mf	https://www.quant-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
3	Nippon Life India Asset Management Limited	nippon-mf	https://mf.nipponindiaim.com	https://mf.nipponindiaim.com/logo.png	2026-10-31 21:01:24.048983+05:30	2026-10-31 21:03:49.481181+05:30
4	Motilal Oswal Asset Management Company Limited	motilal-mf	https://www.motilaloswalmf.com	https://www.motilaloswalmf.com/logo.png	2026-10-31 21:01:24.048983+05:30	2026-10-31 21:03:49.481181+05:30
5	ICICI Prudential Asset Management Company Limited	icici-pru-mf	https://www.icicipruamc.com	https://www.icicipruamc.com/logo.png	2026-10-31 21:01:24.048983+05:30	2026-10-31 21:03:49.481181+05:30
6	SBI Funds Management Limited	sbi-mf	https://www.sbimf.com	https://www.sbimf.com/logo.png	2026-10-31 21:01:24.048983+05:30	2026-10-31 21:03:49.481181+05:30
63	Edelweiss Mutual Fund	edelweiss-mf	https://www.edelweiss-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
64	LIC Mutual Fund	lic-mf	https://www.lic-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
65	The Wealth Company Mutual Fund	the-wealth-company-mf	https://www.the-wealth-company-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
66	Unifi Mutual Fund	unifi-mf	https://www.unifi-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
67	UTI Mutual Fund	uti-mf	https://www.uti-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
68	Mahindra Manulife Mutual Fund	mahindra-manulife-mf	https://www.mahindra-manulife-mf.com	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:43.978965+05:30
69	Baroda BNP Paribas Mutual Fund	baroda-bnp-paribas-mf	https://www.baroda-bnp-paribas-mf.com	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:43.978965+05:30
70	Navi Mutual Fund	navi-mf	https://www.navi-mf.com	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:43.978965+05:30
71	Shriram Mutual Fund	shriram-mf	https://www.shriram-mf.com	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:43.978965+05:30
72	Taurus Mutual Fund	taurus-mf	https://www.taurus-mf.com	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:43.978965+05:30
73	Abakkus Mutual Fund	abakkus-mf	https://www.abakkus-mf.com	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:43.978965+05:30
74	Old Bridge Mutual Fund	old-bridge-mf	https://www.old-bridge-mf.com	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:43.978965+05:30
75	Invesco Mutual Fund	invesco-mf	https://www.invesco-mf.com	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:44.101404+05:30
1	PPFAS Mutual Fund	ppfas-mf	https://amc.ppfas.com	https://amc.ppfas.com/logo.png	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:06.390952+05:30
76	WhiteOak Capital Mutual Fund	whiteoak-capital-mf	https://www.whiteoak-capital-mf.com	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:44.101404+05:30
25	Motilal Oswal Mutual Fund	motilal-oswal-mf	https://www.motilal-oswal-mf.com	\N	2026-10-31 22:15:40.911007+05:30	2026-10-31 22:23:17.501609+05:30
26	ICICI Prudential Mutual Fund	icici-prudential-mf	https://www.icici-prudential-mf.com	\N	2026-10-31 22:15:42.1488+05:30	2026-10-31 22:23:18.824834+05:30
77	Canara Robeco Mutual Fund	canara-robeco-mf	https://www.canara-robeco-mf.com	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:44.145375+05:30
79	HSBC Mutual Fund	hsbc-mf	https://www.hsbc-mf.com	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:44.145375+05:30
80	JM Financial Mutual Fund	jm-financial-mf	https://www.jm-financial-mf.com	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:44.145375+05:30
46	Axis Mutual Fund	axis-mf	https://www.axis-mf.com	\N	2026-11-01 14:25:16.143413+05:30	2026-11-01 14:25:16.143413+05:30
47	Franklin Templeton Mutual Fund	franklin-templeton-mf	https://www.franklin-templeton-mf.com	\N	2026-11-01 14:25:16.143413+05:30	2026-11-01 14:25:16.143413+05:30
48	ITI Mutual Fund	iti-mf	https://www.iti-mf.com	\N	2026-11-01 14:25:16.143413+05:30	2026-11-01 14:25:16.143413+05:30
49	Kotak Mahindra Mutual Fund	kotak-mahindra-mf	https://www.kotak-mahindra-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
50	Aditya Birla Sun Life Mutual Fund	aditya-birla-sun-life-mf	https://www.aditya-birla-sun-life-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
51	Bandhan Mutual Fund	bandhan-mf	https://www.bandhan-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
52	DSP Mutual Fund	dsp-mf	https://www.dsp-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
53	PGIM India Mutual Fund	pgim-india-mf	https://www.pgim-india-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:43.912488+05:30
81	Mirae Asset Mutual Fund	mirae-asset-mf	https://www.mirae-asset-mf.com	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:44.145375+05:30
82	NJ Mutual Fund	nj-mf	https://www.nj-mf.com	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:44.145375+05:30
83	Samco Mutual Fund	samco-mf	https://www.samco-mf.com	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:44.145375+05:30
84	360 ONE Mutual Fund	360-one-mf	https://www.360-one-mf.com	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:44.145375+05:30
85	AlphaGrep Mutual Fund	alphagrep-mf	https://www.alphagrep-mf.com	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:44.145375+05:30
86	Helios Mutual Fund	helios-mf	https://www.helios-mf.com	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:44.145375+05:30
87	Jio BlackRock Mutual Fund	jio-blackrock-mf	https://www.jio-blackrock-mf.com	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:44.145375+05:30
88	Zerodha Mutual Fund	zerodha-mf	https://www.zerodha-mf.com	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:44.231897+05:30
89	Choice Mutual Fund	choice-mf	https://www.choice-mf.com	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:44.231897+05:30
90	ASK Mutual Fund	ask-mf	https://www.ask-mf.com	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:44.344733+05:30
91	Carnelian Mutual Fund	carnelian-mf	https://www.carnelian-mf.com	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:44.344733+05:30
92	Lakshya Mutual Fund	lakshya-mf	https://www.lakshya-mf.com	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:44.3905+05:30
93	Monarch Mutual Fund	monarch-mf	https://www.monarch-mf.com	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:44.3905+05:30
94	Angel One Mutual Fund	angel-one-mf	https://www.angel-one-mf.com	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:44.476073+05:30
62	Capitalmind Mutual Fund	capitalmind-mf	https://www.capitalmind-mf.com	\N	2026-11-01 14:25:43.912488+05:30	2026-11-03 10:13:07.5075+05:30
2	HDFC Mutual Fund	hdfc-mf	https://www.hdfcfund.com	https://www.hdfcfund.com/logo.png	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:10.657023+05:30
78	Groww Mutual Fund	groww-mf	https://www.groww-mf.com	\N	2026-11-01 14:25:44.145375+05:30	2026-11-02 14:40:01.319475+05:30
24	Nippon India Mutual Fund	nippon-india-mf	https://www.nippon-india-mf.com	\N	2026-10-31 22:15:38.414085+05:30	2026-11-02 14:15:46.625132+05:30
\.


--
-- Data for Name: batch_sync_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.batch_sync_logs (id, mutual_fund_id, holding_date, status, records_processed, source_info, error_message, started_at, completed_at) FROM stdin;
1	\N	2024-09-30	SUCCESS	38	demo_seed_initial_snapshot_2024_09.sql	\N	2026-10-31 20:56:24.048983+05:30	2026-10-31 21:01:24.048983+05:30
2	\N	2024-09-30	SUCCESS	38	demo_seed_initial_snapshot_2024_09.sql	\N	2026-10-31 20:57:24.137296+05:30	2026-10-31 21:02:24.137296+05:30
3	\N	2024-09-30	SUCCESS	38	demo_seed_initial_snapshot_2024_09.sql	\N	2026-10-31 20:58:49.481181+05:30	2026-10-31 21:03:49.481181+05:30
4	1	2024-10-31	SUCCESS	8	122639_ppfas_flexicap_2024_10.xlsx	\N	2026-10-31 22:13:45.623+05:30	2026-10-31 22:13:47.334295+05:30
5	1	2024-10-31	SUCCESS	8	122639_ppfas_flexicap_2024_10.xlsx	\N	2026-10-31 22:14:32.399+05:30	2026-10-31 22:14:33.368167+05:30
6	\N	2024-10-31	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in official AMFI master feed.	2026-10-31 22:14:52.783+05:30	2026-10-31 22:14:53.740684+05:30
7	\N	2024-10-31	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in official AMFI master feed.	2026-10-31 22:15:08.699+05:30	2026-10-31 22:15:09.652894+05:30
8	2	2024-10-31	FAILED	0	Intermittent timeout simulation	Connection timeout	2026-10-31 22:15:16.022916+05:30	2026-10-31 22:15:16.022916+05:30
9	2	2024-10-31	SUCCESS	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-10-31 22:15:21.487+05:30	2026-10-31 22:15:22.794815+05:30
10	\N	2024-10-31	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in official AMFI master feed.	2026-10-31 22:15:23.218+05:30	2026-10-31 22:15:24.746265+05:30
11	1	2024-10-31	SUCCESS	8	122639_ppfas_flexicap_2024_10.xlsx	\N	2026-10-31 22:15:34.546+05:30	2026-10-31 22:15:35.405825+05:30
12	2	2024-10-31	SUCCESS	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-10-31 22:15:35.831+05:30	2026-10-31 22:15:36.851012+05:30
13	3	2024-10-31	SUCCESS	6	118778_nippon_smallcap_2024_10.xlsx	\N	2026-10-31 22:15:37.266+05:30	2026-10-31 22:15:38.414085+05:30
14	4	2024-10-31	SUCCESS	2	145552_motilal_fof_2024_10.xlsx	\N	2026-10-31 22:15:38.837+05:30	2026-10-31 22:15:40.911007+05:30
15	5	2024-10-31	SUCCESS	5	120251_icici_baf_2024_10.xlsx	\N	2026-10-31 22:15:41.317+05:30	2026-10-31 22:15:42.1488+05:30
16	1	2024-10-31	SUCCESS	8	122639_ppfas_flexicap_2024_10.xlsx	\N	2026-10-31 22:17:11.385+05:30	2026-10-31 22:17:11.939798+05:30
17	2	2024-10-31	SUCCESS	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-10-31 22:17:12.368+05:30	2026-10-31 22:17:13.08146+05:30
18	3	2024-10-31	SUCCESS	6	118778_nippon_smallcap_2024_10.xlsx	\N	2026-10-31 22:17:13.503+05:30	2026-10-31 22:17:14.33406+05:30
19	4	2024-10-31	SUCCESS	2	145552_motilal_fof_2024_10.xlsx	\N	2026-10-31 22:17:14.753+05:30	2026-10-31 22:17:15.4628+05:30
20	5	2024-10-31	SUCCESS	5	120251_icici_baf_2024_10.xlsx	\N	2026-10-31 22:17:15.872+05:30	2026-10-31 22:17:16.549249+05:30
21	1	2024-10-31	SUCCESS	8	122639_ppfas_flexicap_2024_10.xlsx	\N	2026-10-31 22:18:30.56+05:30	2026-10-31 22:18:31.585793+05:30
22	2	2024-10-31	SUCCESS	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-10-31 22:18:31.62+05:30	2026-10-31 22:18:32.592895+05:30
23	\N	2024-10-31	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in official AMFI master feed.	2026-10-31 22:18:33.011+05:30	2026-10-31 22:18:33.847279+05:30
24	1	2024-10-31	SUCCESS	8	122639_ppfas_flexicap_2024_10.xlsx	\N	2026-10-31 22:18:56.633+05:30	2026-10-31 22:18:58.062669+05:30
25	2	2024-10-31	SUCCESS	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-10-31 22:18:58.096+05:30	2026-10-31 22:18:58.971378+05:30
26	\N	2024-10-31	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in official AMFI master feed.	2026-10-31 22:18:59.393+05:30	2026-10-31 22:19:00.362208+05:30
27	1	2024-10-31	SUCCESS	8	122639_ppfas_flexicap_2024_10.xlsx	\N	2026-10-31 22:23:12.946+05:30	2026-10-31 22:23:13.780901+05:30
28	2	2024-10-31	SUCCESS	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-10-31 22:23:14.221+05:30	2026-10-31 22:23:15.046785+05:30
29	3	2024-10-31	SUCCESS	6	118778_nippon_smallcap_2024_10.xlsx	\N	2026-10-31 22:23:15.469+05:30	2026-10-31 22:23:16.314355+05:30
30	4	2024-10-31	SUCCESS	2	145552_motilal_fof_2024_10.xlsx	\N	2026-10-31 22:23:16.73+05:30	2026-10-31 22:23:17.501609+05:30
31	5	2024-10-31	SUCCESS	5	120251_icici_baf_2024_10.xlsx	\N	2026-10-31 22:23:17.91+05:30	2026-10-31 22:23:18.824834+05:30
32	2	2024-10-31	SUCCESS	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-10-31 22:25:48.66+05:30	2026-10-31 22:25:49.671052+05:30
33	\N	2024-10-31	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in official AMFI master feed.	2026-10-31 22:25:50.092+05:30	2026-10-31 22:25:50.816011+05:30
34	2	2024-10-31	SUCCESS	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-10-31 22:26:00.303+05:30	2026-10-31 22:26:01.23217+05:30
35	\N	2024-10-31	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in official AMFI master feed.	2026-10-31 22:26:01.66+05:30	2026-10-31 22:26:02.39018+05:30
36	2	2024-10-31	SUCCESS	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-10-31 22:34:16.631+05:30	2026-10-31 22:34:17.490728+05:30
37	\N	2024-10-31	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in official AMFI master feed.	2026-10-31 22:34:17.924+05:30	2026-10-31 22:34:18.556852+05:30
38	2	2024-10-31	SUCCESS	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-11-01 12:40:21.553+05:30	2026-11-01 12:40:23.395448+05:30
39	\N	2024-10-31	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in official AMFI master feed.	2026-11-01 12:40:23.829+05:30	2026-11-01 12:40:25.750841+05:30
40	2	2024-10-31	SUCCESS	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-11-01 12:46:04.513+05:30	2026-11-01 12:46:06.138614+05:30
41	\N	2024-10-31	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in official AMFI master feed.	2026-11-01 12:46:06.567+05:30	2026-11-01 12:46:08.027147+05:30
47	3	2024-10-31	SUCCESS	6	118778_nippon_smallcap_2024_10.xlsx	\N	2026-11-01 14:52:41.031+05:30	2026-11-01 14:52:41.038154+05:30
48	2	2024-10-31	SUCCESS	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-11-01 14:52:41.071+05:30	2026-11-01 14:52:41.077702+05:30
49	5	2024-10-31	SUCCESS	5	120251_icici_baf_2024_10.xlsx	\N	2026-11-01 14:52:41.084+05:30	2026-11-01 14:52:41.091285+05:30
50	1	2024-10-31	SUCCESS	8	122639_ppfas_flexicap_2024_10.xlsx	\N	2026-11-01 14:52:41.098+05:30	2026-11-01 14:52:41.104959+05:30
51	4	2024-10-31	SUCCESS	2	145552_motilal_fof_2024_10.xlsx	\N	2026-11-01 14:52:41.114+05:30	2026-11-01 14:52:41.120547+05:30
52	3	2024-10-31	SUCCESS	6	118778_nippon_smallcap_2024_10.xlsx	\N	2026-11-01 14:52:41.159+05:30	2026-11-01 14:52:41.164562+05:30
53	2	2024-10-31	SUCCESS	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-11-01 14:52:41.173+05:30	2026-11-01 14:52:41.179047+05:30
54	5	2024-10-31	SUCCESS	5	120251_icici_baf_2024_10.xlsx	\N	2026-11-01 14:52:41.189+05:30	2026-11-01 14:52:41.195185+05:30
55	1	2024-10-31	SUCCESS	8	122639_ppfas_flexicap_2024_10.xlsx	\N	2026-11-01 14:52:41.2+05:30	2026-11-01 14:52:41.207282+05:30
56	4	2024-10-31	SUCCESS	2	145552_motilal_fof_2024_10.xlsx	\N	2026-11-01 14:52:41.219+05:30	2026-11-01 14:52:41.22553+05:30
57	270	2024-09-30	COMPLETED	79	6_sbi_all_schemes_2024_09.xlsx#SLMF	\N	2026-11-01 19:46:24.257+05:30	2026-11-01 19:46:23.69111+05:30
58	212	2026-09-30	COMPLETED	32	62_capitalmind_cmflexi_2024_09.xlsx#CMFLEXI_30th September 2026	\N	2026-11-01 19:46:24.339+05:30	2026-11-01 19:46:24.33075+05:30
59	1237	2026-09-30	COMPLETED	53	69_baroda_bnpparibas_2024_09.xls#YR15	\N	2026-11-01 19:46:24.56+05:30	2026-11-01 19:46:24.368007+05:30
60	613	2026-09-30	COMPLETED	47	78_groww_monthly_portfolio_2024_09.xlsx#IB01	\N	2026-11-01 19:46:24.872+05:30	2026-11-01 19:46:24.596618+05:30
61	1227	2026-09-30	COMPLETED	1	93_monarch_overnight_2024_09.xls#MNOVNFD	\N	2026-11-01 19:46:24.926+05:30	2026-11-01 19:46:24.909704+05:30
62	1	2024-10-31	STALE	8	1_ppfas_flexicap_2024_10.xlsx	\N	2026-11-02 13:50:16.232+05:30	2026-11-02 13:50:17.173937+05:30
63	1	2026-09-30	NO_DATA	0	Scheme Code: 122639	No monthly disclosure available matching requested date 2026-09-30 for scheme 122639. (Silently falling back to another month/year is prohibited).	2026-11-02 13:50:25.351+05:30	2026-11-02 13:50:26.532759+05:30
64	\N	2026-09-30	FAILED	0	Scheme Code: 100033	Scheme code 100033 not found in AMFI master feed or local database.	2026-11-02 13:50:40.364+05:30	2026-11-02 13:50:41.184743+05:30
65	6	2026-09-30	NO_SOURCE	0	Scheme Code: 119598	No verified official AMC monthly disclosure adapter configured for AMFI scheme code 119598.	2026-11-02 13:51:01.175+05:30	2026-11-02 13:51:02.1355+05:30
66	3	2024-10-31	STALE	6	3_nippon_smallcap_2024_10.xlsx	\N	2026-11-02 13:51:08.717+05:30	2026-11-02 13:51:09.57647+05:30
67	2	2024-10-31	STALE	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-11-02 13:51:09.995+05:30	2026-11-02 13:51:10.87792+05:30
68	613	2024-09-30	STALE	47	78_groww_monthly_portfolio_2024_09.xlsx#IB01	\N	2026-11-02 13:51:11.3+05:30	2026-11-02 13:51:12.429784+05:30
69	212	2026-09-30	FAILED	0	Scheme Code: 153738	null value in column "weight_percentage" of relation "fund_holdings" violates not-null constraint	2026-11-02 13:51:18.715+05:30	2026-11-02 13:51:19.484672+05:30
70	212	2024-09-30	STALE	33	62_capitalmind_cmflexi_2024_09.xlsx#CMFLEXI_30th September 2026	\N	2026-11-02 13:53:17.734+05:30	2026-11-02 13:53:18.619626+05:30
71	212	2024-09-30	STALE	33	62_capitalmind_cmflexi_2024_09.xlsx#CMFLEXI_30th September 2026	\N	2026-11-02 13:53:35.801+05:30	2026-11-02 13:53:37.104774+05:30
72	\N	2026-09-30	FAILED	0	Scheme Code: 100033	Scheme code 100033 not found in AMFI master feed or local database.	2026-11-02 13:59:49.176+05:30	2026-11-02 13:59:49.91577+05:30
73	1	2024-10-31	STALE	8	1_ppfas_flexicap_2024_10.xlsx	\N	2026-11-02 13:59:50.33+05:30	2026-11-02 13:59:50.984286+05:30
74	212	2024-09-30	STALE	33	62_capitalmind_cmflexi_2024_09.xlsx#CMFLEXI_30th September 2026	\N	2026-11-02 13:59:51.405+05:30	2026-11-02 13:59:52.050418+05:30
75	2	2024-10-31	STALE	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-11-02 13:59:52.482+05:30	2026-11-02 13:59:53.147675+05:30
76	\N	2026-09-30	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in AMFI master feed or local database.	2026-11-02 13:59:53.569+05:30	2026-11-02 13:59:54.160435+05:30
77	1	2024-10-31	STALE	8	1_ppfas_flexicap_2024_10.xlsx	\N	2026-11-02 14:15:11.637+05:30	2026-11-02 14:15:12.859227+05:30
78	3	2024-10-31	STALE	6	3_nippon_smallcap_2024_10.xlsx	\N	2026-11-02 14:15:45.78+05:30	2026-11-02 14:15:46.625132+05:30
79	2	2024-10-31	STALE	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-11-02 14:15:47.043+05:30	2026-11-02 14:15:47.770052+05:30
80	613	2024-09-30	STALE	47	78_groww_monthly_portfolio_2024_09.xlsx#IB01	\N	2026-11-02 14:15:48.192+05:30	2026-11-02 14:15:49.500444+05:30
81	613	2026-09-30	SUCCESS	47	78_groww_monthly_portfolio_2024_09.xlsx#IB01	\N	2026-11-02 14:39:58.477+05:30	2026-11-02 14:40:01.319475+05:30
82	\N	2026-09-30	FAILED	0	Scheme Code: 100033	Scheme code 100033 not found in AMFI master feed or local database.	2026-11-02 16:50:51.241+05:30	2026-11-02 16:50:52.310415+05:30
83	1	2024-10-31	STALE	8	1_ppfas_flexicap_2024_10.xlsx	\N	2026-11-02 16:50:52.724+05:30	2026-11-02 16:50:53.654913+05:30
84	212	2024-09-30	STALE	33	62_capitalmind_cmflexi_2024_09.xlsx#CMFLEXI_30th September 2026	\N	2026-11-02 16:50:54.079+05:30	2026-11-02 16:50:54.870264+05:30
85	\N	2026-09-30	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in AMFI master feed or local database.	2026-11-02 16:50:55.307+05:30	2026-11-02 16:50:56.022458+05:30
86	2	2024-10-31	STALE	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-11-02 16:50:56.432+05:30	2026-11-02 16:50:57.136739+05:30
87	\N	2026-09-30	FAILED	0	Scheme Code: 100033	Scheme code 100033 not found in AMFI master feed or local database.	2026-11-02 17:00:13.173+05:30	2026-11-02 17:00:13.797051+05:30
88	1	2024-10-31	STALE	8	1_ppfas_flexicap_2024_10.xlsx	\N	2026-11-02 17:00:14.209+05:30	2026-11-02 17:00:14.757601+05:30
89	212	2024-09-30	STALE	33	62_capitalmind_cmflexi_2024_09.xlsx#CMFLEXI_30th September 2026	\N	2026-11-02 17:00:15.174+05:30	2026-11-02 17:00:15.783778+05:30
90	\N	2026-09-30	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in AMFI master feed or local database.	2026-11-02 17:00:16.216+05:30	2026-11-02 17:00:16.753876+05:30
91	2	2024-10-31	STALE	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-11-02 17:00:17.163+05:30	2026-11-02 17:00:17.739243+05:30
92	\N	2026-09-30	FAILED	0	Scheme Code: 100033	Scheme code 100033 not found in AMFI master feed or local database.	2026-11-03 10:10:52.917+05:30	2026-11-03 10:10:53.787559+05:30
93	1	2024-10-31	STALE	8	1_ppfas_flexicap_2024_10.xlsx	\N	2026-11-03 10:10:54.194+05:30	2026-11-03 10:10:54.882871+05:30
94	212	2026-09-30	SUCCESS	33	62_capitalmind_cmflexi_2024_09.xlsx#CMFLEXI_30th September 2026	\N	2026-11-03 10:10:55.3+05:30	2026-11-03 10:10:55.934853+05:30
95	\N	2026-09-30	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in AMFI master feed or local database.	2026-11-03 10:10:56.363+05:30	2026-11-03 10:10:56.951856+05:30
96	2	2024-10-31	STALE	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-11-03 10:10:57.362+05:30	2026-11-03 10:10:58.001081+05:30
97	\N	2026-09-30	FAILED	0	Scheme Code: 100033	Scheme code 100033 not found in AMFI master feed or local database.	2026-11-03 10:13:04.527+05:30	2026-11-03 10:13:05.29886+05:30
98	1	2024-10-31	STALE	8	1_ppfas_flexicap_2024_10.xlsx	\N	2026-11-03 10:13:05.71+05:30	2026-11-03 10:13:06.390952+05:30
99	212	2026-09-30	SUCCESS	33	62_capitalmind_cmflexi_2024_09.xlsx#CMFLEXI_30th September 2026	\N	2026-11-03 10:13:06.812+05:30	2026-11-03 10:13:07.5075+05:30
100	\N	2026-09-30	FAILED	0	Scheme Code: 999999	Scheme code 999999 not found in AMFI master feed or local database.	2026-11-03 10:13:07.95+05:30	2026-11-03 10:13:08.59274+05:30
101	2	2024-10-31	STALE	7	118989_hdfc_top100_2024_10.xlsx	\N	2026-11-03 10:13:09+05:30	2026-11-03 10:13:10.657023+05:30
\.


--
-- Data for Name: fund_holdings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.fund_holdings (id, mutual_fund_id, security_id, holding_date, quantity, market_value_in_inr, weight_percentage, rating, created_at) FROM stdin;
663	270	1	2024-09-30	10255000.00	177621.73	6.080	Banks	2026-11-01 19:46:23.69111+05:30
664	270	2	2024-09-30	3800000.00	112219.70	3.840	Petroleum Products	2026-11-01 19:46:23.69111+05:30
665	270	5	2024-09-30	7400000.00	94202.00	3.220	Banks	2026-11-01 19:46:23.69111+05:30
666	270	9	2024-09-30	11000000.00	86669.00	2.960	Banks	2026-11-01 19:46:23.69111+05:30
667	270	652	2024-09-30	1910000.00	82116.63	2.810	Capital Markets	2026-11-01 19:46:23.69111+05:30
668	270	653	2024-09-30	270874.00	79001.76	2.700	Pharmaceuticals & Biotechnology	2026-11-01 19:46:23.69111+05:30
669	270	654	2024-09-30	3835645.00	77934.55	2.670	Finance	2026-11-01 19:46:23.69111+05:30
670	270	4	2024-09-30	3800000.00	71272.80	2.440	IT - Software	2026-11-01 19:46:23.69111+05:30
671	270	656	2024-09-30	3800000.00	70113.80	2.400	Consumer Durables	2026-11-01 19:46:23.69111+05:30
672	270	16	2024-09-30	920000.00	64551.34	2.210	IT - Software	2026-11-01 19:46:23.69111+05:30
673	270	658	2024-09-30	28995000.00	60973.59	2.090	Non - Ferrous Metals	2026-11-01 19:46:23.69111+05:30
674	270	659	2024-09-30	2010050.00	56191.95	1.920	Cement & Cement Products	2026-11-01 19:46:23.69111+05:30
675	270	660	2024-09-30	2900000.00	53764.55	1.840	Banks	2026-11-01 19:46:23.69111+05:30
676	270	661	2024-09-30	200000.00	52617.80	1.800	Cement & Cement Products	2026-11-01 19:46:23.69111+05:30
677	270	662	2024-09-30	2900000.00	52081.10	1.780	Pharmaceuticals & Biotechnology	2026-11-01 19:46:23.69111+05:30
678	270	663	2024-09-30	7615000.00	51926.69	1.780	Leisure Services	2026-11-01 19:46:23.69111+05:30
679	270	664	2024-09-30	6500000.00	49803.00	1.700	Personal Products	2026-11-01 19:46:23.69111+05:30
680	270	3	2024-09-30	1145000.00	48874.33	1.670	IT - Software	2026-11-01 19:46:23.69111+05:30
681	270	666	2024-09-30	4700000.00	47453.55	1.620	Power	2026-11-01 19:46:23.69111+05:30
682	270	667	2024-09-30	830000.00	45179.81	1.550	Pharmaceuticals & Biotechnology	2026-11-01 19:46:23.69111+05:30
683	270	668	2024-09-30	3251225.00	44613.31	1.530	Auto Components	2026-11-01 19:46:23.69111+05:30
684	270	669	2024-09-30	5600000.00	42347.20	1.450	Non - Ferrous Metals	2026-11-01 19:46:23.69111+05:30
685	270	670	2024-09-30	10625345.00	41709.79	1.430	Telecom - Services	2026-11-01 19:46:23.69111+05:30
686	270	671	2024-09-30	2900000.00	40408.60	1.380	Personal Products	2026-11-01 19:46:23.69111+05:30
687	270	672	2024-09-30	2680947.00	39300.00	1.340	Consumer Durables	2026-11-01 19:46:23.69111+05:30
688	270	673	2024-09-30	3769412.00	39188.69	1.340	Ferrous Metals	2026-11-01 19:46:23.69111+05:30
689	270	674	2024-09-30	3509432.00	38661.66	1.320	Auto Components	2026-11-01 19:46:23.69111+05:30
690	270	7	2024-09-30	7400000.00	38343.10	1.310	Diversified FMCG	2026-11-01 19:46:23.69111+05:30
691	270	676	2024-09-30	2250664.00	38103.74	1.300	Construction	2026-11-01 19:46:23.69111+05:30
692	270	677	2024-09-30	239060.00	37981.61	1.300	Auto Components	2026-11-01 19:46:23.69111+05:30
693	270	678	2024-09-30	1996038.00	37485.59	1.280	Power	2026-11-01 19:46:23.69111+05:30
694	270	679	2024-09-30	2000000.00	36880.00	1.260	Insurance	2026-11-01 19:46:23.69111+05:30
695	270	6	2024-09-30	2000000.00	34191.00	1.170	Telecom - Services	2026-11-01 19:46:23.69111+05:30
696	270	681	2024-09-30	1358440.00	34143.71	1.170	Cement & Cement Products	2026-11-01 19:46:23.69111+05:30
697	270	682	2024-09-30	79230.00	33993.00	1.160	Textiles & Apparels	2026-11-01 19:46:23.69111+05:30
698	270	683	2024-09-30	256000.00	33889.28	1.160	Automobiles	2026-11-01 19:46:23.69111+05:30
699	270	684	2024-09-30	559191.00	33846.71	1.160	Pharmaceuticals & Biotechnology	2026-11-01 19:46:23.69111+05:30
700	270	685	2024-09-30	1579376.00	32593.58	1.110	Consumer Durables	2026-11-01 19:46:23.69111+05:30
701	270	686	2024-09-30	16400000.00	32080.04	1.100	Retailing	2026-11-01 19:46:23.69111+05:30
702	270	687	2024-09-30	7470500.00	31749.63	1.090	Transport Services	2026-11-01 19:46:23.69111+05:30
703	270	688	2024-09-30	1632889.00	30604.42	1.050	Industrial Manufacturing	2026-11-01 19:46:23.69111+05:30
704	270	689	2024-09-30	1495281.00	30559.06	1.050	Finance	2026-11-01 19:46:23.69111+05:30
705	270	690	2024-09-30	470000.00	29348.45	1.000	IT - Software	2026-11-01 19:46:23.69111+05:30
706	270	691	2024-09-30	490000.00	26706.96	0.910	IT - Software	2026-11-01 19:46:23.69111+05:30
707	270	692	2024-09-30	4247600.00	26432.81	0.900	Consumer Durables	2026-11-01 19:46:23.69111+05:30
708	270	693	2024-09-30	1807803.00	26095.64	0.890	Telecom - Services	2026-11-01 19:46:23.69111+05:30
709	270	694	2024-09-30	5600000.00	25961.60	0.890	Pharmaceuticals & Biotechnology	2026-11-01 19:46:23.69111+05:30
710	270	695	2024-09-30	11000000.00	25894.00	0.890	Agricultural, Commercial & Construction Vehicles	2026-11-01 19:46:23.69111+05:30
711	270	696	2024-09-30	616702.00	25584.19	0.880	Industrial Products	2026-11-01 19:46:23.69111+05:30
712	270	697	2024-09-30	1147496.00	24963.20	0.850	Beverages	2026-11-01 19:46:23.69111+05:30
713	270	21	2024-09-30	560000.00	24281.88	0.830	Auto Components	2026-11-01 19:46:23.69111+05:30
714	270	699	2024-09-30	650000.00	21467.55	0.730	Healthcare Services	2026-11-01 19:46:23.69111+05:30
715	270	700	2024-09-30	560000.00	21062.44	0.720	Industrial Products	2026-11-01 19:46:23.69111+05:30
716	270	701	2024-09-30	1162265.00	20246.66	0.690	Pharmaceuticals & Biotechnology	2026-11-01 19:46:23.69111+05:30
717	270	702	2024-09-30	935051.00	19323.76	0.660	Chemicals & Petrochemicals	2026-11-01 19:46:23.69111+05:30
718	270	703	2024-09-30	11000000.00	18540.50	0.630	Ferrous Metals	2026-11-01 19:46:23.69111+05:30
719	270	704	2024-09-30	16753861.00	18529.77	0.630	Banks	2026-11-01 19:46:23.69111+05:30
720	270	705	2024-09-30	1512000.00	17983.73	0.620	Food Products	2026-11-01 19:46:23.69111+05:30
721	270	706	2024-09-30	930776.00	17466.48	0.600	Textiles & Apparels	2026-11-01 19:46:23.69111+05:30
1	1	1	2024-09-30	36200000.00	5849800000.00	7.850	\N	2026-10-31 21:01:24.048983+05:30
2	1	7	2024-09-30	98000000.00	4851000000.00	6.510	\N	2026-10-31 21:01:24.048983+05:30
3	1	12	2024-09-30	6400000.00	4582400000.00	6.150	\N	2026-10-31 21:01:24.048983+05:30
4	1	30	2024-09-30	2500000.00	3726000000.00	5.000	\N	2026-10-31 21:01:24.048983+05:30
5	1	29	2024-09-30	950000.00	3353500000.00	4.500	\N	2026-10-31 21:01:24.048983+05:30
6	1	31	2024-09-30	1800000.00	2755800000.00	3.700	\N	2026-10-31 21:01:24.048983+05:30
7	1	3	2024-09-30	650000.00	2697500000.00	3.620	\N	2026-10-31 21:01:24.048983+05:30
8	1	34	2024-09-30	1.00	6259722000.00	8.400	SOV	2026-10-31 21:01:24.048983+05:30
9	2	5	2024-09-30	27500000.00	3437500000.00	9.510	\N	2026-10-31 21:01:24.048983+05:30
10	2	1	2024-09-30	20500000.00	3312800000.00	9.160	\N	2026-10-31 21:01:24.048983+05:30
11	2	2	2024-09-30	10400000.00	3016000000.00	8.340	\N	2026-10-31 21:01:24.048983+05:30
12	2	4	2024-09-30	12800000.00	2432000000.00	6.730	\N	2026-10-31 21:01:24.048983+05:30
13	2	8	2024-09-30	5100000.00	1887000000.00	5.220	\N	2026-10-31 21:01:24.048983+05:30
14	2	6	2024-09-30	11000000.00	1815000000.00	5.020	\N	2026-10-31 21:01:24.048983+05:30
15	2	34	2024-09-30	1.00	1518310500.00	4.200	SOV	2026-10-31 21:01:24.048983+05:30
16	3	21	2024-09-30	5800000.00	2473800000.00	4.200	\N	2026-10-31 21:01:24.048983+05:30
17	3	22	2024-09-30	2500000.00	2238200000.00	3.800	\N	2026-10-31 21:01:24.048983+05:30
18	3	23	2024-09-30	12500000.00	2061500000.00	3.500	\N	2026-10-31 21:01:24.048983+05:30
19	3	25	2024-09-30	3100000.00	1825900000.00	3.100	\N	2026-10-31 21:01:24.048983+05:30
722	270	707	2024-09-30	4710652.00	16932.44	0.580	Cement & Cement Products	2026-11-01 19:46:23.69111+05:30
723	270	708	2024-09-30	20000000.00	14244.00	0.490	Auto Components	2026-11-01 19:46:23.69111+05:30
724	270	709	2024-09-30	1440401.00	13245.21	0.450	Consumer Durables	2026-11-01 19:46:23.69111+05:30
725	270	710	2024-09-30	892077.00	13114.87	0.450	Chemicals & Petrochemicals	2026-11-01 19:46:23.69111+05:30
726	270	711	2024-09-30	1550000.00	12572.83	0.430	Consumer Durables	2026-11-01 19:46:23.69111+05:30
727	270	712	2024-09-30	1662530.00	12359.25	0.420	Auto Components	2026-11-01 19:46:23.69111+05:30
20	3	24	2024-09-30	11200000.00	1649200000.00	2.800	\N	2026-10-31 21:01:24.048983+05:30
21	3	26	2024-09-30	10500000.00	1472500000.00	2.500	\N	2026-10-31 21:01:24.048983+05:30
22	3	27	2024-09-30	18000000.00	1295800000.00	2.200	\N	2026-10-31 21:01:24.048983+05:30
23	3	28	2024-09-30	4900000.00	1060200000.00	1.800	\N	2026-10-31 21:01:24.048983+05:30
24	3	34	2024-09-30	1.00	3180643200.00	5.400	SOV	2026-10-31 21:01:24.048983+05:30
25	4	32	2024-09-30	31500000.00	4870589400.00	99.600	\N	2026-10-31 21:01:24.048983+05:30
26	4	34	2024-09-30	1.00	19560600.00	0.400	SOV	2026-10-31 21:01:24.048983+05:30
27	5	33	2024-09-30	174000000.00	17442114000.00	28.500	SOV	2026-10-31 21:01:24.048983+05:30
28	5	5	2024-09-30	32000000.00	4000000000.00	6.530	\N	2026-10-31 21:01:24.048983+05:30
29	5	1	2024-09-30	22500000.00	3636000000.00	5.940	\N	2026-10-31 21:01:24.048983+05:30
30	5	2	2024-09-30	12000000.00	3480000000.00	5.680	\N	2026-10-31 21:01:24.048983+05:30
31	5	6	2024-09-30	19000000.00	3135000000.00	5.120	\N	2026-10-31 21:01:24.048983+05:30
32	5	34	2024-09-30	1.00	7588849600.00	12.400	SOV	2026-10-31 21:01:24.048983+05:30
33	6	2	2024-09-30	13900000.00	4031000000.00	8.170	\N	2026-10-31 21:01:24.048983+05:30
34	6	1	2024-09-30	24100000.00	3894560000.00	7.890	\N	2026-10-31 21:01:24.048983+05:30
35	6	4	2024-09-30	16500000.00	3135000000.00	6.350	\N	2026-10-31 21:01:24.048983+05:30
36	6	5	2024-09-30	24000000.00	3000000000.00	6.080	\N	2026-10-31 21:01:24.048983+05:30
37	6	8	2024-09-30	7000000.00	2590000000.00	5.250	\N	2026-10-31 21:01:24.048983+05:30
38	6	34	2024-09-30	1.00	2367364800.00	4.800	SOV	2026-10-31 21:01:24.048983+05:30
858	613	843	2026-09-30	3110.00	130.65	0.985	\N	2026-11-01 19:46:24.596618+05:30
156	3	21	2024-10-31	5850000.00	249512.00	4.220	\N	2026-10-31 22:15:38.414085+05:30
157	3	22	2024-10-31	2520000.00	225600.00	3.820	\N	2026-10-31 22:15:38.414085+05:30
158	3	23	2024-10-31	12600000.00	207800.00	3.510	\N	2026-10-31 22:15:38.414085+05:30
159	3	25	2024-10-31	3150000.00	185535.00	3.140	\N	2026-10-31 22:15:38.414085+05:30
160	3	24	2024-10-31	11300000.00	166400.00	2.810	\N	2026-10-31 22:15:38.414085+05:30
164	5	33	2024-10-31	175000000.00	1754200.00	28.580	SOV	2026-10-31 22:15:42.1488+05:30
165	5	5	2024-10-31	32200000.00	402500.00	6.560	\N	2026-10-31 22:15:42.1488+05:30
166	5	1	2024-10-31	22700000.00	366832.00	5.980	\N	2026-10-31 22:15:42.1488+05:30
167	5	2	2024-10-31	12100000.00	350900.00	5.720	\N	2026-10-31 22:15:42.1488+05:30
168	5	34	2024-10-31	1.00	755200.00	12.310	\N	2026-10-31 22:15:42.1488+05:30
728	270	713	2024-09-30	2900000.00	12071.25	0.410	Consumer Durables	2026-11-01 19:46:23.69111+05:30
161	3	34	2024-10-31	1.00	319500.00	5.410	\N	2026-10-31 22:15:38.414085+05:30
729	270	714	2024-09-30	2000000.00	10829.00	0.370	IT - Software	2026-11-01 19:46:23.69111+05:30
730	270	11	2024-09-30	332011.00	9821.88	0.340	Diversified FMCG	2026-11-01 19:46:23.69111+05:30
731	270	716	2024-09-30	2000000.00	8501.00	0.290	Gas	2026-11-01 19:46:23.69111+05:30
732	270	717	2024-09-30	6500000.00	7921.55	0.270	Leisure Services	2026-11-01 19:46:23.69111+05:30
733	270	718	2024-09-30	968454.00	7655.63	0.260	Ferrous Metals	2026-11-01 19:46:23.69111+05:30
734	270	719	2024-09-30	15400.00	7542.84	0.260	Industrial Manufacturing	2026-11-01 19:46:23.69111+05:30
735	270	720	2024-09-30	200000.00	5041.40	0.170	Pharmaceuticals & Biotechnology	2026-11-01 19:46:23.69111+05:30
162	4	32	2024-10-31	31800000.00	491700.00	99.650	\N	2026-10-31 22:15:40.911007+05:30
163	4	34	2024-10-31	1.00	1725.00	0.350	\N	2026-10-31 22:15:40.911007+05:30
736	270	721	2024-09-30	1388764.00	3869.79	0.130	Industrial Products	2026-11-01 19:46:23.69111+05:30
737	270	722	2024-09-30	452200.00	28.13	0.000	Chemicals & Petrochemicals	2026-11-01 19:46:23.69111+05:30
738	270	723	2024-09-30	1682520.00	0.00	0.000	Beverages	2026-11-01 19:46:23.69111+05:30
739	270	724	2024-09-30	500000.00	0.00	0.000	IT - Services	2026-11-01 19:46:23.69111+05:30
740	270	725	2024-09-30	250.00	0.00	0.000	Diversified	2026-11-01 19:46:23.69111+05:30
741	270	34	2024-09-30	1.00	261893.76	8.950	\N	2026-11-01 19:46:23.69111+05:30
988	613	852	2024-09-30	17751.00	91.60	0.690	\N	2026-11-02 13:51:12.429784+05:30
742	212	727	2026-09-30	107153.00	2911.35	6.310	\N	2026-11-01 19:46:24.33075+05:30
743	212	694	2026-09-30	103131.00	2041.99	4.420	\N	2026-11-01 19:46:24.33075+05:30
744	212	667	2026-09-30	19402.00	1802.74	3.900	\N	2026-11-01 19:46:24.33075+05:30
745	212	730	2026-09-30	2205261.00	1750.32	3.790	\N	2026-11-01 19:46:24.33075+05:30
746	212	14	2026-09-30	531620.00	1687.36	3.650	\N	2026-11-01 19:46:24.33075+05:30
747	212	732	2026-09-30	64856.00	1633.46	3.540	\N	2026-11-01 19:46:24.33075+05:30
134	2	5	2024-10-31	27800000.00	347500.00	9.580	\N	2026-10-31 22:15:22.794815+05:30
135	2	1	2024-10-31	20800000.00	336960.00	9.290	\N	2026-10-31 22:15:22.794815+05:30
136	2	2	2024-10-31	10500000.00	304500.00	8.390	\N	2026-10-31 22:15:22.794815+05:30
137	2	4	2024-10-31	12900000.00	245100.00	6.760	\N	2026-10-31 22:15:22.794815+05:30
138	2	8	2024-10-31	5200000.00	192400.00	5.300	\N	2026-10-31 22:15:22.794815+05:30
139	2	6	2024-10-31	11100000.00	183150.00	5.050	\N	2026-10-31 22:15:22.794815+05:30
140	2	34	2024-10-31	1.00	149300.00	4.120	\N	2026-10-31 22:15:22.794815+05:30
773	212	34	2026-09-30	1.00	1805.86	3.910	\N	2026-11-01 19:46:24.33075+05:30
774	1237	759	2026-09-30	2000.00	1979.98	4.720	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
775	1237	760	2026-09-30	2000.00	1963.30	4.680	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
776	1237	761	2026-09-30	1500.00	1502.65	3.580	CRISIL AA	2026-11-01 19:46:24.368007+05:30
777	1237	762	2026-09-30	1500.00	1497.32	3.570	FITCH AA	2026-11-01 19:46:24.368007+05:30
778	1237	763	2026-09-30	1500.00	1493.72	3.560	CRISIL AA	2026-11-01 19:46:24.368007+05:30
779	1237	764	2026-09-30	1500.00	1485.42	3.540	CRISIL AA	2026-11-01 19:46:24.368007+05:30
780	1237	765	2026-09-30	1400.00	1394.41	3.330	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
781	1237	766	2026-09-30	1300.00	1300.47	3.100	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
782	1237	767	2026-09-30	120.00	1202.77	2.870	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
783	1237	768	2026-09-30	1000.00	1006.12	2.400	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
784	1237	769	2026-09-30	1000.00	1002.82	2.390	ICRA AA+	2026-11-01 19:46:24.368007+05:30
785	1237	770	2026-09-30	1000.00	1001.74	2.390	FITCH AA	2026-11-01 19:46:24.368007+05:30
786	1237	771	2026-09-30	1000.00	1000.67	2.390	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
787	1237	772	2026-09-30	1000.00	998.01	2.380	ICRA AA	2026-11-01 19:46:24.368007+05:30
788	1237	773	2026-09-30	1000.00	997.89	2.380	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
789	1237	774	2026-09-30	1000.00	996.27	2.380	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
790	1237	775	2026-09-30	1000.00	994.80	2.370	CRISIL AA	2026-11-01 19:46:24.368007+05:30
791	1237	776	2026-09-30	850.00	839.38	2.000	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
792	1237	777	2026-09-30	800.00	802.89	1.910	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
793	1237	778	2026-09-30	800.00	793.69	1.890	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
794	1237	779	2026-09-30	800.00	792.59	1.890	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
795	1237	780	2026-09-30	800000.00	777.70	1.850	Sovereign	2026-11-01 19:46:24.368007+05:30
796	1237	781	2026-09-30	750.00	750.47	1.790	CARE AAA	2026-11-01 19:46:24.368007+05:30
797	1237	782	2026-09-30	700.00	697.47	1.660	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
798	1237	783	2026-09-30	700.00	697.14	1.660	ICRA AA+	2026-11-01 19:46:24.368007+05:30
799	1237	784	2026-09-30	72756.00	521.06	1.240	ICRA AA+	2026-11-01 19:46:24.368007+05:30
800	1237	785	2026-09-30	500000.00	512.36	1.220	Sovereign	2026-11-01 19:46:24.368007+05:30
801	1237	786	2026-09-30	500000.00	507.82	1.210	Sovereign	2026-11-01 19:46:24.368007+05:30
802	1237	787	2026-09-30	500.00	504.22	1.200	CRISIL AA+	2026-11-01 19:46:24.368007+05:30
803	1237	33	2026-09-30	500000.00	501.64	1.200	Sovereign	2026-11-01 19:46:24.368007+05:30
804	1237	789	2026-09-30	500.00	500.24	1.190	FITCH AAA	2026-11-01 19:46:24.368007+05:30
805	1237	790	2026-09-30	500.00	499.89	1.190	CRISIL AA+	2026-11-01 19:46:24.368007+05:30
806	1237	791	2026-09-30	500.00	499.82	1.190	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
807	1237	792	2026-09-30	500.00	498.11	1.190	ICRA AAA	2026-11-01 19:46:24.368007+05:30
808	1237	793	2026-09-30	500.00	496.64	1.180	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
809	1237	794	2026-09-30	500.00	496.24	1.180	ICRA AA+	2026-11-01 19:46:24.368007+05:30
810	1237	795	2026-09-30	500.00	496.13	1.180	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
811	1237	796	2026-09-30	500.00	495.60	1.180	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
812	1237	797	2026-09-30	500.00	495.43	1.180	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
813	1237	798	2026-09-30	500.00	490.77	1.170	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
814	1237	799	2026-09-30	500.00	490.00	1.170	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
815	1237	800	2026-09-30	40.00	405.98	0.970	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
816	1237	801	2026-09-30	400000.00	403.44	0.960	Sovereign	2026-11-01 19:46:24.368007+05:30
817	1237	802	2026-09-30	500.00	338.19	0.810	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
818	1237	803	2026-09-30	200000.00	197.60	0.470	Sovereign	2026-11-01 19:46:24.368007+05:30
819	1237	804	2026-09-30	200.00	196.82	0.470	CRISIL AAA	2026-11-01 19:46:24.368007+05:30
820	1237	805	2026-09-30	20.00	191.79	0.460	CRISIL AAA(CE)	2026-11-01 19:46:24.368007+05:30
821	1237	806	2026-09-30	100000.00	100.85	0.240	Sovereign	2026-11-01 19:46:24.368007+05:30
822	1237	807	2026-09-30	9.00	895.71	2.140	CRISIL AAA(SO)	2026-11-01 19:46:24.368007+05:30
823	1237	808	2026-09-30	5.00	253.29	0.600	CRISIL AAA(SO)	2026-11-01 19:46:24.368007+05:30
824	1237	809	2026-09-30	1423.90	170.96	0.410	\N	2026-11-01 19:46:24.368007+05:30
825	1237	810	2026-09-30	585.00	0.00	0.000	ICRA D	2026-11-01 19:46:24.368007+05:30
826	1237	34	2026-09-30	1.00	2797.08	6.720	\N	2026-11-01 19:46:24.368007+05:30
748	212	733	2026-09-30	33420.00	1604.16	3.470	\N	2026-11-01 19:46:24.33075+05:30
749	212	734	2026-09-30	473115.00	1536.68	3.330	\N	2026-11-01 19:46:24.33075+05:30
750	212	735	2026-09-30	463611.00	1525.28	3.300	\N	2026-11-01 19:46:24.33075+05:30
751	212	736	2026-09-30	45954.00	1516.67	3.280	\N	2026-11-01 19:46:24.33075+05:30
752	212	737	2026-09-30	71521.00	1516.25	3.280	\N	2026-11-01 19:46:24.33075+05:30
753	212	738	2026-09-30	33897.00	1479.94	3.210	\N	2026-11-01 19:46:24.33075+05:30
754	212	739	2026-09-30	174369.00	1476.12	3.200	\N	2026-11-01 19:46:24.33075+05:30
755	212	740	2026-09-30	13488.00	1466.69	3.180	\N	2026-11-01 19:46:24.33075+05:30
756	212	741	2026-09-30	892404.00	1456.94	3.160	\N	2026-11-01 19:46:24.33075+05:30
757	212	742	2026-09-30	351916.00	1419.45	3.070	\N	2026-11-01 19:46:24.33075+05:30
873	613	34	2026-09-30	1.00	280.53	2.115	\N	2026-11-01 19:46:24.596618+05:30
874	1227	34	2026-09-30	1.00	7074.87	100.000	\N	2026-11-01 19:46:24.909704+05:30
948	613	5	2024-09-30	86762.00	1146.73	8.644	\N	2026-11-02 13:51:12.429784+05:30
949	613	8	2024-09-30	24801.00	932.52	7.029	\N	2026-11-02 13:51:12.429784+05:30
950	613	1	2024-09-30	109502.00	776.04	5.850	\N	2026-11-02 13:51:12.429784+05:30
951	613	6	2024-09-30	35660.00	626.55	4.723	\N	2026-11-02 13:51:12.429784+05:30
952	613	816	2024-09-30	47253.00	453.35	3.417	\N	2026-11-02 13:51:12.429784+05:30
953	613	817	2024-09-30	9153.00	435.68	3.284	\N	2026-11-02 13:51:12.429784+05:30
954	613	9	2024-09-30	41569.00	398.85	3.006	\N	2026-11-02 13:51:12.429784+05:30
989	613	853	2024-09-30	1353.00	63.16	0.476	\N	2026-11-02 13:51:12.429784+05:30
990	613	854	2024-09-30	23029.00	57.60	0.434	\N	2026-11-02 13:51:12.429784+05:30
991	613	855	2024-09-30	5339.00	49.64	0.374	\N	2026-11-02 13:51:12.429784+05:30
992	613	856	2024-09-30	6518.00	2.56	0.019	\N	2026-11-02 13:51:12.429784+05:30
993	613	857	2024-09-30	11980.00	1198.00	9.030		2026-11-02 13:51:12.429784+05:30
994	613	976	2024-09-30	\N	280.53	2.115	\N	2026-11-02 13:51:12.429784+05:30
859	613	669	2026-09-30	13719.00	129.21	0.974	\N	2026-11-01 19:46:24.596618+05:30
860	613	845	2026-09-30	7003.00	123.47	0.931	\N	2026-11-01 19:46:24.596618+05:30
861	613	846	2026-09-30	1714.00	122.55	0.924	\N	2026-11-01 19:46:24.596618+05:30
862	613	11	2026-09-30	6518.00	122.48	0.923	\N	2026-11-01 19:46:24.596618+05:30
863	613	848	2026-09-30	37092.00	119.71	0.902	\N	2026-11-01 19:46:24.596618+05:30
864	613	695	2026-09-30	77587.00	119.63	0.902	\N	2026-11-01 19:46:24.596618+05:30
865	613	850	2026-09-30	2295.00	116.49	0.878	\N	2026-11-01 19:46:24.596618+05:30
866	613	743	2026-09-30	203.00	95.61	0.721	\N	2026-11-01 19:46:24.596618+05:30
867	613	852	2026-09-30	17751.00	91.60	0.690	\N	2026-11-01 19:46:24.596618+05:30
868	613	853	2026-09-30	1353.00	63.16	0.476	\N	2026-11-01 19:46:24.596618+05:30
869	613	854	2026-09-30	23029.00	57.60	0.434	\N	2026-11-01 19:46:24.596618+05:30
870	613	855	2026-09-30	5339.00	49.64	0.374	\N	2026-11-01 19:46:24.596618+05:30
871	613	856	2026-09-30	6518.00	2.56	0.019	\N	2026-11-01 19:46:24.596618+05:30
872	613	857	2026-09-30	11980.00	1198.00	9.030		2026-11-01 19:46:24.596618+05:30
118	1	1	2024-10-31	36500000.00	591300.00	7.920	\N	2026-10-31 22:13:47.334295+05:30
119	1	7	2024-10-31	98500000.00	487575.00	6.530	\N	2026-10-31 22:13:47.334295+05:30
120	1	12	2024-10-31	6450000.00	461820.00	6.190	\N	2026-10-31 22:13:47.334295+05:30
121	1	3	2024-10-31	660000.00	273900.00	3.670	\N	2026-10-31 22:13:47.334295+05:30
122	1	30	2024-10-31	2550000.00	380000.00	5.090	\N	2026-10-31 22:13:47.334295+05:30
123	1	29	2024-10-31	960000.00	338880.00	4.540	\N	2026-10-31 22:13:47.334295+05:30
124	1	31	2024-10-31	1820000.00	278460.00	3.730	\N	2026-10-31 22:13:47.334295+05:30
125	1	34	2024-10-31	1.00	622365.00	8.330	\N	2026-10-31 22:13:47.334295+05:30
758	212	743	2026-09-30	2997.00	1411.59	3.060	\N	2026-11-01 19:46:24.33075+05:30
759	212	712	2026-09-30	169580.00	1407.51	3.050	\N	2026-11-01 19:46:24.33075+05:30
760	212	745	2026-09-30	30470.00	1397.66	3.030	\N	2026-11-01 19:46:24.33075+05:30
761	212	746	2026-09-30	91527.00	1395.33	3.020	\N	2026-11-01 19:46:24.33075+05:30
762	212	747	2026-09-30	123222.00	1380.09	2.990	\N	2026-11-01 19:46:24.33075+05:30
763	212	748	2026-09-30	81461.00	1362.03	2.950	\N	2026-11-01 19:46:24.33075+05:30
764	212	686	2026-09-30	417177.00	1334.97	2.890	\N	2026-11-01 19:46:24.33075+05:30
765	212	750	2026-09-30	68976.00	1328.48	2.880	\N	2026-11-01 19:46:24.33075+05:30
766	212	751	2026-09-30	15873.00	1296.11	2.810	\N	2026-11-01 19:46:24.33075+05:30
767	212	752	2026-09-30	149641.00	1284.82	2.780	\N	2026-11-01 19:46:24.33075+05:30
768	212	753	2026-09-30	188751.00	1279.35	2.770	\N	2026-11-01 19:46:24.33075+05:30
769	212	754	2026-09-30	109638.00	1273.99	2.760	\N	2026-11-01 19:46:24.33075+05:30
770	212	659	2026-09-30	37792.00	1157.15	2.510	\N	2026-11-01 19:46:24.33075+05:30
771	212	756	2026-09-30	1848.00	196.44	0.430	\N	2026-11-01 19:46:24.33075+05:30
772	212	757	2026-09-30	35000.00	34.56	0.070	Sovereign	2026-11-01 19:46:24.33075+05:30
1376	212	1009	2026-09-30	\N	1926.00	4.170	\N	2026-11-03 10:10:55.934853+05:30
1377	212	976	2026-09-30	\N	\N	0.000	\N	2026-11-03 10:10:55.934853+05:30
996	212	727	2024-09-30	107153.00	2911.35	6.310	\N	2026-11-02 13:53:18.619626+05:30
997	212	694	2024-09-30	103131.00	2041.99	4.420	\N	2026-11-02 13:53:18.619626+05:30
998	212	667	2024-09-30	19402.00	1802.74	3.900	\N	2026-11-02 13:53:18.619626+05:30
999	212	730	2024-09-30	2205261.00	1750.32	3.790	\N	2026-11-02 13:53:18.619626+05:30
1000	212	14	2024-09-30	531620.00	1687.36	3.650	\N	2026-11-02 13:53:18.619626+05:30
961	613	10	2024-09-30	24911.00	305.41	2.302	\N	2026-11-02 13:51:12.429784+05:30
962	613	733	2024-09-30	6280.00	301.44	2.272	\N	2026-11-02 13:51:12.429784+05:30
963	613	827	2024-09-30	76777.00	298.13	2.247	\N	2026-11-02 13:51:12.429784+05:30
964	613	828	2024-09-30	13483.00	273.84	2.064	\N	2026-11-02 13:51:12.429784+05:30
965	613	2	2024-09-30	19277.00	228.82	1.725	\N	2026-11-02 13:51:12.429784+05:30
966	613	679	2024-09-30	13058.00	221.52	1.670	\N	2026-11-02 13:51:12.429784+05:30
967	613	831	2024-09-30	52086.00	217.20	1.637	\N	2026-11-02 13:51:12.429784+05:30
968	613	740	2024-09-30	1906.00	207.26	1.562	\N	2026-11-02 13:51:12.429784+05:30
969	613	745	2024-09-30	4474.00	205.22	1.547	\N	2026-11-02 13:51:12.429784+05:30
970	613	834	2024-09-30	5795.00	181.77	1.370	\N	2026-11-02 13:51:12.429784+05:30
971	613	4	2024-09-30	17711.00	176.07	1.327	\N	2026-11-02 13:51:12.429784+05:30
972	613	836	2024-09-30	10027.00	172.82	1.303	\N	2026-11-02 13:51:12.429784+05:30
973	613	18	2024-09-30	5928.00	155.41	1.171	\N	2026-11-02 13:51:12.429784+05:30
974	613	838	2024-09-30	37619.00	155.33	1.171	\N	2026-11-02 13:51:12.429784+05:30
975	613	839	2024-09-30	12295.00	151.60	1.143	\N	2026-11-02 13:51:12.429784+05:30
976	613	703	2024-09-30	78848.00	145.32	1.095	\N	2026-11-02 13:51:12.429784+05:30
977	613	841	2024-09-30	4476.00	138.40	1.043	\N	2026-11-02 13:51:12.429784+05:30
978	613	667	2024-09-30	1410.00	131.01	0.988	\N	2026-11-02 13:51:12.429784+05:30
955	613	741	2024-09-30	220320.00	359.69	2.711	\N	2026-11-02 13:51:12.429784+05:30
956	613	820	2024-09-30	109370.00	349.98	2.638	\N	2026-11-02 13:51:12.429784+05:30
957	613	821	2024-09-30	11644.00	343.50	2.589	\N	2026-11-02 13:51:12.429784+05:30
958	613	822	2024-09-30	20483.00	331.82	2.501	\N	2026-11-02 13:51:12.429784+05:30
959	613	823	2024-09-30	31746.00	311.97	2.352	\N	2026-11-02 13:51:12.429784+05:30
960	613	824	2024-09-30	20383.00	310.64	2.341	\N	2026-11-02 13:51:12.429784+05:30
979	613	843	2024-09-30	3110.00	130.65	0.985	\N	2026-11-02 13:51:12.429784+05:30
980	613	669	2024-09-30	13719.00	129.21	0.974	\N	2026-11-02 13:51:12.429784+05:30
981	613	845	2024-09-30	7003.00	123.47	0.931	\N	2026-11-02 13:51:12.429784+05:30
982	613	846	2024-09-30	1714.00	122.55	0.924	\N	2026-11-02 13:51:12.429784+05:30
983	613	11	2024-09-30	6518.00	122.48	0.923	\N	2026-11-02 13:51:12.429784+05:30
984	613	848	2024-09-30	37092.00	119.71	0.902	\N	2026-11-02 13:51:12.429784+05:30
985	613	695	2024-09-30	77587.00	119.63	0.902	\N	2026-11-02 13:51:12.429784+05:30
986	613	850	2024-09-30	2295.00	116.49	0.878	\N	2026-11-02 13:51:12.429784+05:30
987	613	743	2024-09-30	203.00	95.61	0.721	\N	2026-11-02 13:51:12.429784+05:30
827	613	5	2026-09-30	86762.00	1146.73	8.644	\N	2026-11-01 19:46:24.596618+05:30
828	613	8	2026-09-30	24801.00	932.52	7.029	\N	2026-11-01 19:46:24.596618+05:30
829	613	1	2026-09-30	109502.00	776.04	5.850	\N	2026-11-01 19:46:24.596618+05:30
830	613	6	2026-09-30	35660.00	626.55	4.723	\N	2026-11-01 19:46:24.596618+05:30
831	613	816	2026-09-30	47253.00	453.35	3.417	\N	2026-11-01 19:46:24.596618+05:30
832	613	817	2026-09-30	9153.00	435.68	3.284	\N	2026-11-01 19:46:24.596618+05:30
833	613	9	2026-09-30	41569.00	398.85	3.006	\N	2026-11-01 19:46:24.596618+05:30
834	613	741	2026-09-30	220320.00	359.69	2.711	\N	2026-11-01 19:46:24.596618+05:30
835	613	820	2026-09-30	109370.00	349.98	2.638	\N	2026-11-01 19:46:24.596618+05:30
836	613	821	2026-09-30	11644.00	343.50	2.589	\N	2026-11-01 19:46:24.596618+05:30
837	613	822	2026-09-30	20483.00	331.82	2.501	\N	2026-11-01 19:46:24.596618+05:30
838	613	823	2026-09-30	31746.00	311.97	2.352	\N	2026-11-01 19:46:24.596618+05:30
839	613	824	2026-09-30	20383.00	310.64	2.341	\N	2026-11-01 19:46:24.596618+05:30
840	613	10	2026-09-30	24911.00	305.41	2.302	\N	2026-11-01 19:46:24.596618+05:30
841	613	733	2026-09-30	6280.00	301.44	2.272	\N	2026-11-01 19:46:24.596618+05:30
842	613	827	2026-09-30	76777.00	298.13	2.247	\N	2026-11-01 19:46:24.596618+05:30
843	613	828	2026-09-30	13483.00	273.84	2.064	\N	2026-11-01 19:46:24.596618+05:30
844	613	2	2026-09-30	19277.00	228.82	1.725	\N	2026-11-01 19:46:24.596618+05:30
845	613	679	2026-09-30	13058.00	221.52	1.670	\N	2026-11-01 19:46:24.596618+05:30
846	613	831	2026-09-30	52086.00	217.20	1.637	\N	2026-11-01 19:46:24.596618+05:30
847	613	740	2026-09-30	1906.00	207.26	1.562	\N	2026-11-01 19:46:24.596618+05:30
848	613	745	2026-09-30	4474.00	205.22	1.547	\N	2026-11-01 19:46:24.596618+05:30
849	613	834	2026-09-30	5795.00	181.77	1.370	\N	2026-11-01 19:46:24.596618+05:30
850	613	4	2026-09-30	17711.00	176.07	1.327	\N	2026-11-01 19:46:24.596618+05:30
851	613	836	2026-09-30	10027.00	172.82	1.303	\N	2026-11-01 19:46:24.596618+05:30
852	613	18	2026-09-30	5928.00	155.41	1.171	\N	2026-11-01 19:46:24.596618+05:30
853	613	838	2026-09-30	37619.00	155.33	1.171	\N	2026-11-01 19:46:24.596618+05:30
854	613	839	2026-09-30	12295.00	151.60	1.143	\N	2026-11-01 19:46:24.596618+05:30
855	613	703	2026-09-30	78848.00	145.32	1.095	\N	2026-11-01 19:46:24.596618+05:30
856	613	841	2026-09-30	4476.00	138.40	1.043	\N	2026-11-01 19:46:24.596618+05:30
857	613	667	2026-09-30	1410.00	131.01	0.988	\N	2026-11-01 19:46:24.596618+05:30
1224	613	976	2026-09-30	\N	280.53	2.115	\N	2026-11-02 14:40:01.319475+05:30
1001	212	732	2024-09-30	64856.00	1633.46	3.540	\N	2026-11-02 13:53:18.619626+05:30
1002	212	733	2024-09-30	33420.00	1604.16	3.470	\N	2026-11-02 13:53:18.619626+05:30
1003	212	734	2024-09-30	473115.00	1536.68	3.330	\N	2026-11-02 13:53:18.619626+05:30
1004	212	735	2024-09-30	463611.00	1525.28	3.300	\N	2026-11-02 13:53:18.619626+05:30
1005	212	736	2024-09-30	45954.00	1516.67	3.280	\N	2026-11-02 13:53:18.619626+05:30
1006	212	737	2024-09-30	71521.00	1516.25	3.280	\N	2026-11-02 13:53:18.619626+05:30
1007	212	738	2024-09-30	33897.00	1479.94	3.210	\N	2026-11-02 13:53:18.619626+05:30
1008	212	739	2024-09-30	174369.00	1476.12	3.200	\N	2026-11-02 13:53:18.619626+05:30
1009	212	740	2024-09-30	13488.00	1466.69	3.180	\N	2026-11-02 13:53:18.619626+05:30
1010	212	741	2024-09-30	892404.00	1456.94	3.160	\N	2026-11-02 13:53:18.619626+05:30
1011	212	742	2024-09-30	351916.00	1419.45	3.070	\N	2026-11-02 13:53:18.619626+05:30
1012	212	743	2024-09-30	2997.00	1411.59	3.060	\N	2026-11-02 13:53:18.619626+05:30
1013	212	712	2024-09-30	169580.00	1407.51	3.050	\N	2026-11-02 13:53:18.619626+05:30
1014	212	745	2024-09-30	30470.00	1397.66	3.030	\N	2026-11-02 13:53:18.619626+05:30
1015	212	746	2024-09-30	91527.00	1395.33	3.020	\N	2026-11-02 13:53:18.619626+05:30
1016	212	747	2024-09-30	123222.00	1380.09	2.990	\N	2026-11-02 13:53:18.619626+05:30
1017	212	748	2024-09-30	81461.00	1362.03	2.950	\N	2026-11-02 13:53:18.619626+05:30
1018	212	686	2024-09-30	417177.00	1334.97	2.890	\N	2026-11-02 13:53:18.619626+05:30
1019	212	750	2024-09-30	68976.00	1328.48	2.880	\N	2026-11-02 13:53:18.619626+05:30
1020	212	751	2024-09-30	15873.00	1296.11	2.810	\N	2026-11-02 13:53:18.619626+05:30
1021	212	752	2024-09-30	149641.00	1284.82	2.780	\N	2026-11-02 13:53:18.619626+05:30
1022	212	753	2024-09-30	188751.00	1279.35	2.770	\N	2026-11-02 13:53:18.619626+05:30
1023	212	754	2024-09-30	109638.00	1273.99	2.760	\N	2026-11-02 13:53:18.619626+05:30
1024	212	659	2024-09-30	37792.00	1157.15	2.510	\N	2026-11-02 13:53:18.619626+05:30
1025	212	756	2024-09-30	1848.00	196.44	0.430	\N	2026-11-02 13:53:18.619626+05:30
1026	212	757	2024-09-30	35000.00	34.56	0.070	Sovereign	2026-11-02 13:53:18.619626+05:30
1027	212	1009	2024-09-30	\N	1926.00	4.170	\N	2026-11-02 13:53:18.619626+05:30
1028	212	976	2024-09-30	\N	\N	0.000	\N	2026-11-02 13:53:18.619626+05:30
\.


--
-- Data for Name: mutual_funds; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.mutual_funds (id, amc_id, scheme_code, scheme_name, category, plan_type, option_type, expense_ratio, latest_nav, nav_date, fund_manager, exit_load, benchmark, risk_level, aum_crores, created_at, updated_at) FROM stdin;
6	6	119598	SBI Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	0.84	99.5609	2026-10-31	Sohini Andani (DEMO DATA)	1.00% if redeemed within 365 days; Nil thereafter	S&P BSE 100 TRI	Very High	49320.10	2026-10-31 21:01:24.048983+05:30	2026-11-01 14:25:58.416667+05:30
5	5	120251	ICICI Prudential Aggressive Hybrid Fund	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	0.88	433.2800	2026-10-30	Sankaran Naren, Rajat Chandak (DEMO DATA)	1.00% if redeemed within 365 days for units exceeding 10%; Nil thereafter	NIFTY 50 Hybrid Composite Debt 50:50 Index	High	61200.40	2026-10-31 21:01:24.048983+05:30	2026-11-01 14:25:58.704923+05:30
4	4	145552	Motilal Oswal Nasdaq 100 Fund of Fund - Direct Plan - Growth	Fund of Funds	Direct	Growth	0.24	60.0913	2026-10-30	Swapnil Mayekar, Rakesh Shetty (DEMO DATA)	Nil	NASDAQ 100 TRI	Very High	4890.15	2026-10-31 21:01:24.048983+05:30	2026-10-31 22:23:17.501609+05:30
1	1	122639	Parag Parikh Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	0.65	89.7397	2026-11-02	Rajeev Thakkar, Raunak Onkar, Raj Mehta (DEMO DATA)	2.00% if redeemed within 365 days; 1.00% if redeemed between 366-730 days; Nil thereafter	NIFTY 500 TRI	Very High	74520.50	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:06.390952+05:30
2	2	118989	HDFC Mid Cap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	1.05	218.2260	2026-11-02	Rahul Baijal (DEMO DATA)	1.00% if redeemed within 30 days; Nil thereafter	NIFTY 100 TRI	Very High	36150.25	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:10.657023+05:30
47	46	135762	Axis Children's Fund	Children’s Fund - Childrens' Fund	Direct	Growth	\N	29.5668	2026-11-02	\N	\N	\N	\N	\N	2026-11-01 14:25:16.143413+05:30	2026-11-03 10:19:03.086053+05:30
48	46	135764	Axis Children's Fund	Children’s Fund - Childrens' Fund	Direct	Growth	\N	30.1322	2026-11-02	\N	\N	\N	\N	\N	2026-11-01 14:25:16.143413+05:30	2026-11-03 10:19:03.086053+05:30
49	47	129008	Franklin India Banking & PSU Debt Fund	Debt Scheme - Banking and PSU Fund	Direct	Growth	\N	25.3470	2026-11-02	\N	\N	\N	\N	\N	2026-11-01 14:25:16.143413+05:30	2026-11-03 10:19:03.086053+05:30
50	2	128629	HDFC Banking and PSU Debt Fund	Debt Scheme - Banking and PSU Fund	Direct	Growth	\N	25.3981	2026-11-02	\N	\N	\N	\N	\N	2026-11-01 14:25:16.143413+05:30	2026-11-03 10:19:03.086053+05:30
51	48	148534	ITI Banking & PSU Debt Fund	Debt Scheme - Banking and PSU Fund	Direct	Growth	\N	14.2280	2026-11-02	\N	\N	\N	\N	\N	2026-11-01 14:25:16.143413+05:30	2026-11-03 10:19:03.086053+05:30
3	3	118778	Nippon India Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	0.68	192.7580	2026-10-30	Samir Rachh, Kinjal Desai (DEMO DATA)	1.00% if redeemed within 30 days; Nil thereafter	NIFTY Smallcap 250 TRI	Very High	58900.80	2026-10-31 21:01:24.048983+05:30	2026-11-02 14:15:46.625132+05:30
57	49	123693	Kotak Banking and PSU Debt Fund	Debt Scheme - Banking and PSU Fund	Direct	Growth	\N	72.4913	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
58	50	119533	Aditya Birla Sun Life Corporate Bond Fund	Debt Scheme - Corporate Bond Fund	Direct	Growth	\N	120.9677	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
59	51	135916	BANDHAN Corporate Bond Fund	Debt Scheme - Corporate Bond Fund	Direct	Growth	\N	21.2051	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
60	52	144646	DSP Corporate Bond Fund	Debt Scheme - Corporate Bond Fund	Direct	Growth	\N	17.5764	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
61	2	118987	HDFC Corporate Bond Fund	Debt Scheme - Corporate Bond Fund	Direct	Growth	\N	34.9313	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
62	5	120692	ICICI Prudential Corporate Bond Fund	Debt Scheme - Corporate Bond Fund	Direct	Growth	\N	33.3514	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
613	78	119133	Groww Large Cap Fund	Equity Schemes - Large Cap Fund	Direct	Growth	\N	50.2200	2026-10-30	\N	\N	\N	\N	132.67	2026-11-01 14:25:44.145375+05:30	2026-11-02 14:40:01.319475+05:30
152	64	147515	LIC MF Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1438.8960	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
153	68	147564	Mahindra Manulife Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1436.5489	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
154	3	145810	Nippon India Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	149.1230	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
155	53	147606	PGIM India Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1430.1302	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
156	61	151190	quant Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	12.6728	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
157	6	119833	SBI OVERNIGHT FUND	Debt Scheme - Overnight Fund	Direct	Growth	\N	4512.8045	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
158	54	146963	Sundaram Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1474.1659	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
159	55	146980	Tata Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1465.5867	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
160	56	149797	TRUSTMF Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1311.8710	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
161	56	153520	TRUSTMF Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1012.9811	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
162	57	147003	Union Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1461.1886	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
163	67	120785	UTI - Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	3799.4793	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
164	50	119498	Aditya Birla Sun Life Short Term Fund	Debt Scheme - Short Duration Fund	Direct	Growth	\N	55.1768	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
165	52	119226	DSP Short Term Fund	Debt Scheme - Short Duration Fund	Direct	Growth	\N	53.8799	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
166	47	118567	Franklin India Short-Term Income Plan (no. of segregated portfolios- 3)	Debt Scheme - Short Duration Fund	Direct	Growth	\N	4281.4140	2025-05-02	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
167	47	118566	Franklin India Short-Term Income Plan (no. of segregated portfolios- 3)	Debt Scheme - Short Duration Fund	Direct	Growth	\N	4460.0426	2025-05-02	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
168	47	118568	Franklin India Short-Term Income Plan (no. of segregated portfolios- 3)	Debt Scheme - Short Duration Fund	Direct	Growth	\N	3622.9808	2025-05-02	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
212	62	153738	Capitalmind Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	10.0007	2026-11-02	\N	\N	\N	\N	462.91	2026-11-01 14:25:43.978965+05:30	2026-11-03 10:13:07.5075+05:30
252	55	147757	Tata Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	23.6636	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
253	57	147492	Union Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	28.4700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
254	73	154477	Abakkus Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	9.2240	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
255	50	119436	Aditya Birla Sun Life Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	1005.8600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
256	51	118419	Bandhan Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	157.0770	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
257	58	119350	BANK OF INDIA LARGE & MID CAP FUND	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	103.0900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
258	69	148474	Baroda BNP Paribas Large and Mid Cap fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	28.4984	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
259	52	119218	DSP Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	657.5560	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
260	63	140175	Edelweiss Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	101.6520	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
261	47	118510	Franklin India Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	196.3596	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
262	5	120596	ICICI Prudential Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	1065.3100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
263	48	152821	ITI Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	9.6979	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
352	60	153075	Bajaj Finserv Consumption Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.0660	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
353	60	153157	Bajaj Finserv Healthcare Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	11.8830	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
354	58	154093	Bank of India Banking & Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	8.9600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
355	58	152789	Bank of India Business Cycle Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.3600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
356	58	153139	Bank of India Consumption Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.7300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
357	58	119364	BANK OF INDIA MANUFACTURING & INFRASTRUCTURE FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	75.8800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
358	69	119333	Baroda BNP Paribas Banking and Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	52.4151	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
359	69	153847	Baroda BNP Paribas Business Conglomerates Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.5431	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
452	61	151853	quant Healthcare Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	18.4988	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
453	61	120833	Quant Infrastructure Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	42.9202	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
454	61	151916	quant Manufacturing Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	15.9451	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
455	61	152189	quant Momentum Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	14.7461	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
456	61	152415	quant PSU Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.8710	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
457	61	148925	quant Quantamental Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	25.3554	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
458	61	152067	quant Teck Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	11.1350	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
459	59	147372	QUANTUM ESG BEST IN CLASS STRATEGY FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	23.3000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
460	59	153094	Quantum Ethical Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.6300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
461	6	152657	SBI Automotive Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	12.9007	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
552	51	118473	BANDHAN ELSS - Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	172.9060	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
553	58	119351	BANK OF INDIA ELSS TAX SAVER FUND	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	184.6500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
554	77	118285	Canara Robeco ELSS - Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	192.7400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
555	52	119242	DSP ELSS Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	147.6290	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
556	63	118620	Edelweiss ELSS Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	131.8100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
652	51	153972	Bandhan Healthcare Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	10.9880	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
653	51	118469	BANDHAN Infrastructure Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	54.0360	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
752	67	152369	UTI Nifty 10 yr Benchmark G-Sec ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	25.9591	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
753	67	154466	UTI Nifty 1D Rate Liquid ETF - Growth	Exchange Traded Funds (ETFs	Direct	Growth	\N	1014.6935	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
852	49	119767	Kotak Aggressive Hybrid Fund	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	45.2690	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
853	49	133035	Kotak Aggressive Hybrid Fund	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	73.8470	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
952	46	144394	Axis Aggressive Hybrid Fund	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	22.4100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
953	58	139527	BANK OF INDIA AGGRESSIVE HYBRID FUND	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	44.9400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
954	69	150260	BARODA BNP PARIBAS AGGRESSIVE HYBRID FUND	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	31.3597	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
955	77	118272	Canara Robeco Aggressive Hybrid Fund	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	408.0100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
956	78	145599	Groww Aggressive Hybrid Fund	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	22.4985	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1052	6	120137	SBI 10 YEAR CONSTANT MATURITY GILT FUND	Income/Debt Oriented Schemes - 10-year Constant Maturity Gilt Fund	Direct	Growth	\N	67.9056	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1053	67	150410	UTI 10 year Constant Maturity Gilt Fund	Income/Debt Oriented Schemes - 10-year Constant Maturity Gilt Fund	Direct	Growth	\N	13.1025	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1054	50	119550	Aditya Birla Sun Life Banking & PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	402.7738	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1055	46	120438	Axis Banking and PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	2887.8469	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1056	60	152162	Bajaj Finserv Banking and PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	12.2291	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1057	51	121279	Bandhan Banking and PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	27.1653	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1058	77	150505	Canara Robeco Banking and PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	12.8301	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1059	52	124175	DSP Banking and PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	26.1729	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1060	63	140286	Edelweiss Banking and PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	27.1116	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1152	81	118859	Mirae Asset Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	3021.4683	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1153	71	153035	Shriram Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1130.0378	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1154	71	153282	Shriram Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1102.2222	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1155	71	153283	Shriram Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1000.0000	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1156	71	153280	Shriram Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1114.8664	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1157	71	153281	Shriram Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1000.0000	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1158	67	120304	UTI - Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	469.4258	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1159	76	145971	WhiteOak Capital Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1531.7513	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1160	50	150484	Aditya Birla Sun Life Long Term Fund	Income/Debt Oriented Schemes - Long Term Fund	Direct	Growth	\N	13.2049	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1161	46	151179	Axis Long Term Fund	Income/Debt Oriented Schemes - Long Term Fund	Direct	Growth	\N	1239.9477	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1162	51	152520	BANDHAN LONG TERM FUND	Income/Debt Oriented Schemes - Long Term Fund	Direct	Growth	\N	11.2702	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1163	47	153102	Franklin India Long Term Fund	Income/Debt Oriented Schemes - Long Term Fund	Direct	Growth	\N	10.7640	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1164	2	151313	HDFC Long Term Fund	Income/Debt Oriented Schemes - Long Term Fund	Direct	Growth	\N	12.2838	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1165	5	120743	ICICI Prudential Long Term Fund	Income/Debt Oriented Schemes - Long Term Fund	Direct	Growth	\N	99.0209	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1166	49	152491	Kotak Long Term Fund	Income/Debt Oriented Schemes - Long Term Fund	Direct	Growth	\N	11.0119	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1167	81	153105	Mirae Asset Long Term Fund	Income/Debt Oriented Schemes - Long Term Fund	Direct	Growth	\N	10.3211	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1168	3	143704	Nippon India Nivesh Lakshya Long Term Fund	Income/Debt Oriented Schemes - Long Term Fund	Direct	Growth	\N	18.2193	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1169	6	151214	SBI Long Term Fund	Income/Debt Oriented Schemes - Long Term Fund	Direct	Growth	\N	12.5892	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1252	55	119949	Tata Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	56.3663	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1253	56	149076	TRUSTMF Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	1364.6051	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1254	67	120718	UTI Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	35.9915	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1255	50	119501	Aditya Birla Sun Life Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	607.5350	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1256	46	144754	Axis Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	17.0275	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1257	51	144173	BANDHAN ULTRA SHORT TERM FUND	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	16.7314	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1258	58	119379	BANK OF INDIA ULTRA SHORT TERM FUND	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	3547.7102	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1259	69	143508	Baroda BNP Paribas Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	1697.7298	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1260	77	118317	Canara Robeco Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	4385.7779	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1261	52	119205	DSP Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	4027.5450	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1262	63	154621	Edelweiss Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	1009.7830	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1263	47	152825	Franklin India Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	11.5974	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1264	75	120541	Invesco India Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	3133.5776	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1265	48	148913	ITI Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	1388.3642	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1266	49	119750	Kotak Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	48.7683	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1267	64	147772	LIC MF Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	1469.9898	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1268	68	147731	Mahindra Manulife Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	1531.8691	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1269	81	148529	Mirae Asset Ultra Short-Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	1439.4425	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1270	3	143494	Nippon India Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	4851.4457	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1271	53	138358	PGIM India Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	38.6090	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1272	6	119828	SBI ULTRA SHORT TERM FUND	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	6602.2890	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1273	54	149539	Sundaram Ultra Short Term Fund (Formerly Known as Sundaram Ultra Short Duration Fund)	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	3183.8698	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1366	2	154427	HDFC Nifty Auto Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.3158	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1352	89	154301	Choice Nifty 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.9800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1353	89	154304	Choice Nifty Next 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.5365	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1354	63	154548	Edelweiss Nifty REITs & Realty Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.2854	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1355	78	153704	Groww Nifty 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.2541	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1356	78	153230	Groww Nifty India Railways PSU Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	6.6889	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1357	78	153939	Groww Nifty Midcap 150 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.4228	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1358	78	153786	Groww Nifty Next 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.0494	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1359	78	152637	Groww Nifty Non-Cyclical Consumer Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.8116	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1360	78	154346	Groww Nifty Private Bank Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.0695	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1361	78	154278	Groww Nifty PSU Bank Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.7528	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1362	78	152431	Groww Nifty Smallcap 250 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	11.1971	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1363	78	154383	Groww Nifty Smallcap 250 Momentum Quality 100 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.9507	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1364	78	152092	Groww Nifty Total Market Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	13.1943	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1365	2	154753	HDFC BSE REITS and Commercial Real Estate Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.4456	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1421	50	120546	Aditya Birla Sun Life Gold Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	41.9933	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1452	2	130543	HDFC Income Plus Arbitrage Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	45.7824	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1453	2	154262	HDFC INCOME PLUS ARBITRAGE OMNI FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	10.4309	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1454	2	148903	HDFC Multi-Asset Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	20.0550	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1455	2	150737	HDFC Silver ETF Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	29.8798	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1456	5	120700	ICICI Prudential Aggressive Hybrid Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	237.7950	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1457	5	149331	ICICI Prudential BSE 500 ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	14.9723	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1458	5	120702	ICICI Prudential Diversified Debt Strategy Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	49.5321	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1459	5	154266	ICICI Prudential Diversified Equity All Cap Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	10.1171	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1460	5	148035	ICICI Prudential Diversified Equity All Cap Omni FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	31.2798	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1461	5	120679	ICICI Prudential Dynamic Asset Allocation Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	134.3566	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1462	5	147648	ICICI Prudential Global Advantage Fund (FOF)	Other Scheme - FoF Domestic	Direct	Growth	\N	22.5558	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1463	5	120685	ICICI Prudential Gold ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	44.5409	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1464	5	120313	ICICI Prudential Income plus Arbitrage Omni FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	71.8808	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1465	5	120242	ICICI Prudential Multi Sector Passive FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	170.2122	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1552	50	149794	Aditya Birla Sun Life Nifty SDL Apr 2027 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.4206	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1553	50	149199	Aditya Birla Sun Life Nifty SDL Plus PSU Bond SEP 2026 60:40 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.3594	2026-09-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1554	50	151562	Aditya Birla Sun Life Nifty SDL SEP 2027 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.0118	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1555	94	153529	ANGEL ONE NIFTY 50 INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	9.5040	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1556	94	153330	ANGEL ONE NIFTY TOTAL MARKET INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	11.1803	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1557	94	153956	ANGEL ONE NIFTY TOTAL MARKET MOMENTUM QUALITY 50 INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	9.5720	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1558	46	151300	Axis CRISIL IBX 50:50 Gilt Plus SDL June 2028 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.9705	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1559	46	147666	Axis Nifty 100 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	21.5143	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1560	60	153506	Bajaj Finserv Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.4253	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1561	60	153479	Bajaj Finserv Nifty Next 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.8003	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1652	2	151570	HDFC NIFTY SDL Plus G-Sec Jun 2027 40:60 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.8547	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1653	2	151727	HDFC NIFTY Smallcap 250 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	18.2517	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1654	2	153405	HDFC Nifty Top 20 Equal Weight Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.9244	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1655	2	152713	HDFC NIFTY100 Low Volatility 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.8872	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1656	2	153264	HDFC Nifty100 Quality 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.4926	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1657	2	152430	HDFC NIFTY200 Momentum 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.5832	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1658	2	149107	HDFC NIFTY50 Equal Weight Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	17.7159	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1659	2	152778	HDFC NIFTY500 Multicap 50:25:25 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.4994	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1752	3	148721	Nippon India Nifty 50 Value 20 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	16.9730	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1753	3	152842	Nippon India Nifty 500 Equal Weight Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.9916	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1754	3	153474	Nippon India Nifty 500 Low Volatility 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.3344	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1755	3	152881	Nippon India Nifty 500 Momentum 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.0777	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1756	3	153470	Nippon India Nifty 500 Quality 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.1553	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1852	46	148954	Axis Global Innovation Fund of Fund	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	19.2400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1853	46	148699	Axis Greater China Equity Fund of Fund	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	11.3100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1854	46	150751	Axis NASDAQ 100 US Specific Equity Passive FOF	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	28.7201	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1898	55	119255	Tata Retirement Savings Fund-Moderate Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	76.9860	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
63	3	118814	Nippon India Corporate Bond Fund	Debt Scheme - Corporate Bond Fund	Direct	Growth	\N	67.0292	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
64	53	138330	PGIM India Corporate Bond Fund	Debt Scheme - Corporate Bond Fund	Direct	Growth	\N	50.9567	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
65	6	146215	SBI Corporate Bond Fund	Debt Scheme - Corporate Bond Fund	Direct	Growth	\N	16.9855	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
66	54	119621	Sundaram Corporate Bond Fund	Debt Scheme - Corporate Bond Fund	Direct	Growth	\N	44.0277	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
67	55	149361	Tata Corporate Bond Fund	Debt Scheme - Corporate Bond Fund	Direct	Growth	\N	13.4020	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
68	56	151320	TRUSTMF CORPORATE BOND FUND	Debt Scheme - Corporate Bond Fund	Direct	Growth	\N	1275.8597	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
69	57	143241	Union Corporate Bond Fund	Debt Scheme - Corporate Bond Fund	Direct	Growth	\N	16.4409	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
70	50	134387	Aditya Birla Sun Life Credit Risk Fund	Debt Scheme - Credit Risk Fund	Direct	Growth	\N	28.1555	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
71	51	140603	BANDHAN CREDIT RISK FUND	Debt Scheme - Credit Risk Fund	Direct	Growth	\N	19.0626	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
72	58	133868	BANK OF INDIA CREDIT RISK FUND	Debt Scheme - Credit Risk Fund	Direct	Growth	\N	14.9508	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
73	52	119082	DSP Credit Risk Fund	Debt Scheme - Credit Risk Fund	Direct	Growth	\N	60.8706	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
74	47	118553	Franklin India Credit Risk Fund (No. of segregated portfolios-3)	Debt Scheme - Credit Risk Fund	Direct	Growth	\N	25.5650	2023-06-11	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
75	47	118552	Franklin India Credit Risk Fund (No. of segregated portfolios-3)	Debt Scheme - Credit Risk Fund	Direct	Growth	\N	14.0105	2023-06-11	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
76	5	120711	ICICI Prudential Credit Risk Fund	Debt Scheme - Credit Risk Fund	Direct	Growth	\N	38.6637	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
77	49	119741	Kotak Credit Risk Fund	Debt Scheme - Credit Risk Fund	Direct	Growth	\N	36.3056	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
78	3	118780	Nippon India Credit Risk Fund (Existing Number of Segregated Portfolios - 1)	Debt Scheme - Credit Risk Fund	Direct	Growth	\N	42.4429	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
79	3	148101	Nippon India Credit Risk Fund (Existing Number of Segregated Portfolios - 1)	Debt Scheme - Credit Risk Fund	Direct	Growth	\N	0.5342	2022-01-27	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
80	6	119798	SBI CREDIT RISK FUND	Debt Scheme - Credit Risk Fund	Direct	Growth	\N	54.1184	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
81	47	118495	Franklin India Dynamic Accrual Fund (No. of segregated portfolios- 3)	Debt Scheme - Dynamic Bond	Direct	Growth	\N	84.0329	2022-08-07	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
82	47	118496	Franklin India Dynamic Accrual Fund (No. of segregated portfolios- 3)	Debt Scheme - Dynamic Bond	Direct	Growth	\N	14.1635	2022-08-07	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
83	59	134494	Quantum Dynamic Term Fund	Debt Scheme - Dynamic Bond	Direct	Growth	\N	22.5139	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
84	55	119097	Tata Dynamic Bond Fund	Debt Scheme - Dynamic Bond	Direct	Growth	\N	38.2366	2022-09-23	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
85	60	153206	Bajaj Finserv Gilt Fund	Debt Scheme - Gilt Fund	Direct	Growth	\N	1077.2620	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
86	51	118464	Bandhan Gilt   Fund	Debt Scheme - Gilt Fund	Direct	Growth	\N	40.9845	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
87	52	119099	DSP Gilt Fund	Debt Scheme - Gilt Fund	Direct	Growth	\N	104.2478	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
88	2	119116	HDFC Gilt Fund	Debt Scheme - Gilt Fund	Direct	Growth	\N	59.7835	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
89	5	120590	ICICI Prudential Gilt Fund	Debt Scheme - Gilt Fund	Direct	Growth	\N	114.4203	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
90	49	119757	Kotak Gilt Fund	Debt Scheme - Gilt Fund	Direct	Growth	\N	112.9452	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
91	49	119759	Kotak Gilt Fund	Debt Scheme - Gilt Fund	Direct	Growth	\N	110.2730	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
92	3	118672	Nippon India Gilt Fund	Debt Scheme - Gilt Fund	Direct	Growth	\N	43.9452	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
93	53	138472	PGIM India Gilt Fund	Debt Scheme - Gilt Fund	Direct	Growth	\N	33.1658	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
94	61	151228	quant Gilt Fund	Debt Scheme - Gilt Fund	Direct	Growth	\N	12.4267	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
95	6	119707	SBI GILT FUND	Debt Scheme - Gilt Fund	Direct	Growth	\N	72.5973	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
96	57	150407	Union Gilt Fund	Debt Scheme - Gilt Fund	Direct	Growth	\N	12.2131	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
97	60	151833	Bajaj Finserv Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	1249.5933	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
98	51	118364	BANDHAN LIQUID Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	3455.8869	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
99	58	119369	BANK OF INDIA LIQUID FUND	Debt Scheme - Liquid Fund	Direct	Growth	\N	3297.6244	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
100	62	154011	Capitalmind Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	1061.3071	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
101	63	140196	Edelweiss Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	3701.2703	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
102	47	118577	Franklin India Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	4305.4004	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
103	2	119091	HDFC Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	5620.4317	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
104	5	120197	ICICI Prudential Liquid Fund -	Debt Scheme - Liquid Fund	Direct	Growth	\N	423.5363	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
105	48	147157	ITI Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	1484.2307	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
106	64	120249	LIC MF Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	5195.9646	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
107	3	118701	Nippon India Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	7009.7544	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
108	53	138299	PGIM India Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	373.6490	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
109	1	143269	Parag Parikh Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	1582.4767	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
110	61	120837	Quant Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	45.8091	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
111	61	148513	Quant Liquid Fund	Debt Scheme - Liquid Fund	Direct	IDCW	\N	10.0000	2025-12-15	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
112	61	148510	Quant Liquid Fund	Debt Scheme - Liquid Fund	Direct	IDCW	\N	13.5232	2025-12-15	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
113	61	148512	Quant Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	13.3371	2025-12-15	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
114	59	103734	Quantum Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	38.0069	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
115	6	119800	SBI LIQUID FUND	Debt Scheme - Liquid Fund	Direct	Growth	\N	4474.8670	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
116	54	149664	Sundaram Liquid Fund (Formerly Known as Principal Cash Management Fund)	Debt Scheme - Liquid Fund	Direct	Growth	\N	2531.1037	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
117	55	119861	Tata Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	4518.7112	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
118	65	153883	The Wealth Company Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	1069.0642	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
119	56	148841	TRUSTMF Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	1385.5431	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
120	66	153570	UNIFI LIQUID FUND	Debt Scheme - Liquid Fund	Direct	Growth	\N	1083.1004	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
121	57	119303	Union Liquid Fund	Debt Scheme - Liquid Fund	Direct	Growth	\N	2761.3251	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
122	47	118530	Franklin India Low Duration Fund (No. of Segregated Portfolios-2)	Debt Scheme - Low Duration Fund	Direct	Growth	\N	28.6858	2022-08-07	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
123	47	118528	Franklin India Low Duration Fund (No. of Segregated Portfolios-2)	Debt Scheme - Low Duration Fund	Direct	Growth	\N	13.3317	2022-08-07	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
124	47	118529	Franklin India Low Duration Fund (No. of Segregated Portfolios-2)	Debt Scheme - Low Duration Fund	Direct	Growth	\N	13.1009	2022-08-07	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
125	49	128006	Kotak Medium Term Fund	Debt Scheme - Medium Duration Fund	Direct	Growth	\N	27.4257	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
126	55	119876	Tata Income Fund	Debt Scheme - Medium to Long Duration Fund	Direct	Growth	\N	72.1992	2022-09-23	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
127	51	118384	Bandhan Money  Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	47.5453	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
128	58	153294	Bank of India Money Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	11.2529	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
129	63	140237	Edelweiss Money Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	34.0999	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
130	47	118506	Franklin India Money Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	56.4311	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
131	2	119092	HDFC Money Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	6341.4650	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
132	5	120211	ICICI Prudential Money Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	417.7857	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
133	64	150392	LIC MF Money Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	1310.8082	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
134	3	118719	Nippon India Money Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	4573.1583	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
135	53	148161	PGIM India Money Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	1483.9863	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
136	54	145050	Sundaram Money Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	16.4171	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
137	55	119424	Tata Money Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	5240.0425	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
138	56	150513	TRUSTMF Money Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	1331.3321	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
139	57	149117	Union Money Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	1378.3961	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
140	67	120299	UTI - Money Market Fund	Debt Scheme - Money Market Fund	Direct	Growth	\N	3395.0321	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
141	50	145486	ADITYA BIRLA SUN LIFE OVERNIGHT FUND	Debt Scheme - Overnight Fund	Direct	Growth	\N	1501.2052	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
142	60	151849	Bajaj Finserv Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1218.3703	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
143	51	146191	BANDHAN Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1480.3938	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
144	58	147951	BANK OF INDIA OVERNIGHT FUND	Debt Scheme - Overnight Fund	Direct	Growth	\N	1412.3196	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
145	52	146062	DSP Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1486.8304	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
146	63	147570	Edelweiss Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1435.8650	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
147	47	147214	Franklin India Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1448.2643	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
148	2	119110	HDFC Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	4114.0701	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
149	5	145536	ICICI Prudential Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1495.7319	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
150	48	147713	ITI Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1403.0773	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
151	49	146141	Kotak Overnight Fund	Debt Scheme - Overnight Fund	Direct	Growth	\N	1481.0385	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:43.912488+05:30	2026-11-01 14:25:58.300584+05:30
169	47	118565	Franklin India Short-Term Income Plan (no. of segregated portfolios- 3)	Debt Scheme - Short Duration Fund	Direct	Growth	\N	15097.5360	2025-05-02	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
170	5	120754	ICICI Prudential Short Term Fund	Debt Scheme - Short Duration Fund	Direct	Growth	\N	70.5746	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
171	47	118560	Franklin India Ultra Short Bond Fund (no. of segregated portfolio-1)	Debt Scheme - Ultra Short Duration Fund	Direct	Growth	\N	34.2355	2022-08-07	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
172	47	118561	Franklin India Ultra Short Bond Fund (no. of segregated portfolio-1)	Debt Scheme - Ultra Short Duration Fund	Direct	Growth	\N	12.1512	2022-08-07	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
173	47	118562	Franklin India Ultra Short Bond Fund (no. of segregated portfolio-1)	Debt Scheme - Ultra Short Duration Fund	Direct	Growth	\N	12.1960	2022-08-07	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
174	2	145034	HDFC Ultra Short Term Fund	Debt Scheme - Ultra Short Duration Fund	Direct	Growth	\N	16.7929	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
175	5	120676	ICICI Prudential Ultra Short term Fund	Debt Scheme - Ultra Short Duration Fund	Direct	Growth	\N	32.5955	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
176	4	124234	Motilal Oswal Ultra Short Term Fund	Debt Scheme - Ultra Short Duration Fund	Direct	Growth	\N	18.8550	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
177	55	146075	Tata Ultra Short Term Fund	Debt Scheme - Ultra Short Duration Fund	Direct	Growth	\N	16.2680	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
178	49	119769	Kotak Contra Fund	Equity Scheme - Contra Fund	Direct	Growth	\N	170.5800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
179	6	119835	SBI CONTRA FUND	Equity Scheme - Contra Fund	Direct	Growth	\N	392.4665	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
180	50	119507	Aditya Birla Sun Life Dividend Yield Fund	Equity Scheme - Dividend Yield Fund	Direct	Growth	\N	466.5800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
181	69	152810	Baroda BNP Paribas Dividend Yield Fund	Equity Scheme - Dividend Yield Fund	Direct	Growth	\N	9.4516	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
182	47	118527	Franklin India Dividend Yield Fund	Equity Scheme - Dividend Yield Fund	Direct	Growth	\N	142.3867	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
183	2	148609	HDFC DIVIDEND YIELD FUND	Equity Scheme - Dividend Yield Fund	Direct	Growth	\N	25.5540	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
184	49	154097	Kotak Dividend Yield Fund	Equity Scheme - Dividend Yield Fund	Direct	Growth	\N	9.1830	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
185	64	152022	LIC MF Dividend Yield Fund	Equity Scheme - Dividend Yield Fund	Direct	Growth	\N	33.7148	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
186	6	151478	SBI Dividend Yield Fund	Equity Scheme - Dividend Yield Fund	Direct	Growth	\N	15.4589	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
187	54	149700	Sundaram Dividend Yield Fund (Formerly Known as Principal Dividend Yield Fund)	Equity Scheme - Dividend Yield Fund	Direct	Growth	\N	138.4311	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
188	55	148947	Tata Dividend Yield Fund	Equity Scheme - Dividend Yield Fund	Direct	Growth	\N	20.2379	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
189	50	119544	Aditya Birla Sun Life ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	65.1400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
190	69	150159	Baroda BNP Paribas ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	106.5953	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
191	47	118540	Franklin India ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	1532.3788	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
192	48	147541	ITI ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	26.3129	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
193	49	119773	Kotak ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	132.5160	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
194	4	133386	Motilal Oswal ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	61.4572	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
195	70	151471	NAVI ELSS TAX SAVER NIFTY50 INDEX FUND	Equity Scheme - ELSS	Direct	Growth	\N	14.0358	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
196	53	135601	PGIM India ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	38.6200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
197	1	147481	Parag Parikh ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	30.8526	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
198	61	120847	Quant ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	442.0615	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
199	59	111549	Quantum ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	119.3800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
200	6	119723	SBI ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	441.9245	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
201	71	145819	Shriram ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	22.4758	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
202	54	149570	Sundaram ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	501.5153	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
203	72	118866	Taurus ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	193.2800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
204	57	119307	Union ELSS Tax Saver Fund (Formerly Union Tax Saver (ELSS) Fund	Equity Scheme - ELSS	Direct	Growth	\N	68.1500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
205	67	120715	UTI ELSS Tax Saver Fund	Equity Scheme - ELSS	Direct	Growth	\N	214.7333	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
206	73	154043	Abakkus Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	10.4790	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
207	50	120564	Aditya Birla Sun Life Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	2119.1100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
208	60	151895	Bajaj Finserv Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	15.6170	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
209	51	118424	BANDHAN Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	222.4330	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
210	58	148404	BANK OF INDIA FLEXI CAP FUND	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	40.1000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
211	69	150387	Baroda BNP Paribas Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	15.8483	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
213	52	119076	DSP Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	109.4940	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
214	63	140353	Edelweiss Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	43.3290	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
215	47	118535	Franklin India Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	1706.1334	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
216	2	118955	HDFC Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	2187.5700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
217	48	151379	ITI Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	20.3487	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
218	64	120264	LIC MF Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	109.0698	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
219	4	129046	Motilal Oswal Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	67.6101	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
220	70	143793	Navi Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	27.6602	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
221	3	149094	Nippon India Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	16.7714	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
222	74	154225	Old Bridge Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	10.2800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
223	53	133839	PGIM India Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	41.9100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
225	61	120843	Quant Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	114.7275	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
226	6	119718	SBI FLEXICAP FUND	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	116.2461	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
227	71	144905	Shriram Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	21.4814	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
228	54	150571	Sundaram Flexicap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	14.3481	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
229	55	144546	Tata Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	25.0272	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
230	72	118883	Taurus Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	242.6200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
231	65	153872	The Wealth Company Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	9.2185	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
232	56	152584	TRUSTMF Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	12.3400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
233	66	153543	UNIFI FLEXI CAP FUND	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	10.5554	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
234	57	119292	Union Flexi Cap Fund	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	56.7100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
235	67	120662	UTI - Flexi Cap Fund.	Equity Scheme - Flexi Cap Fund	Direct	Growth	\N	336.2532	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
236	50	119564	Aditya Birla Sun Life Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	162.5776	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
237	51	118421	Bandhan Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	101.2560	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
238	69	150264	Baroda BNP Paribas Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	23.1001	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
239	52	119096	DSP Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	59.5740	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
240	63	150376	Edelweiss Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	16.4560	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
241	47	118564	Franklin India Focused Equity Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	107.8070	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
242	2	118950	HDFC Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	259.6040	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
243	48	151777	ITI Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	16.2400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
244	49	147473	Kotak Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	28.6770	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
245	64	152010	LIC MF Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	22.8886	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
246	4	122389	Motilal Oswal Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	61.8053	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
247	3	118692	Nippon India Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	127.3241	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
248	74	152358	Old Bridge Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	12.9900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
249	61	120834	Quant Focused Fund	Equity Scheme - Focused Fund	Direct	Growth	\N	100.0462	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
250	6	119727	SBI FOCUSED FUND	Equity Scheme - Focused Fund	Direct	Growth	\N	435.2905	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
251	54	149533	Sundaram Focused Fund (Formerly Known as Principal Focused Multicap Fund)	Equity Scheme - Focused Fund	Direct	Growth	\N	176.6201	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:43.978965+05:30	2026-11-01 14:25:58.369995+05:30
264	64	133710	LIC MF Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	41.9308	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
265	4	147704	Motilal Oswal Large and Midcap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	38.5563	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
266	70	135677	Navi Large & Midcap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	41.7593	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
267	3	118678	Nippon India Vision Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	1506.6920	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
268	53	152382	PGIM India Large and Midcap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	12.5200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
269	61	120826	Quant Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	133.6429	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
270	6	119721	SBI LARGE & MIDCAP FUND	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	657.5161	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
271	54	119566	Sundaram Large and Midcap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	96.8645	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
272	55	119202	Tata Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	521.9857	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
273	65	154381	The Wealth Company Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	9.4722	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
274	57	147750	Union Large & Midcap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	28.1400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
275	67	120665	UTI Large & Mid Cap Fund	Equity Scheme - Large & Mid Cap Fund	Direct	Growth	\N	187.9192	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
276	50	119528	Aditya Birla Sun Life Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	554.5300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
277	60	152783	BAJAJ FINSERV LARGE CAP FUND	Equity Scheme - Large Cap Fund	Direct	Growth	\N	9.9950	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
278	51	118479	BANDHAN LARGE CAP FUND	Equity Scheme - Large Cap Fund	Direct	Growth	\N	87.6910	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
279	58	148980	BANK OF INDIA LARGE CAP FUND	Equity Scheme - Large Cap Fund	Direct	Growth	\N	17.0100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
280	69	150187	BARODA BNP PARIBAS LARGE CAP FUND	Equity Scheme - Large Cap Fund	Direct	Growth	\N	248.3810	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
281	52	119250	DSP Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	484.7070	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
282	63	118617	Edelweiss Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	93.9200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
283	47	118531	Franklin India Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	1092.7719	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
284	2	119018	HDFC Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	1164.9520	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
285	5	120586	ICICI Prudential Large Cap Fund (erstwhile Bluechip Fund)	Equity Scheme - Large Cap Fund	Direct	Growth	\N	113.4600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
286	48	148353	ITI Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	18.6704	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
287	49	120152	Kotak Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	624.2450	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
288	64	120267	LIC MF Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	58.6698	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
289	3	118632	Nippon India Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	96.0377	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
290	53	138312	PGIM India Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	386.2900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
291	1	154155	Parag Parikh Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	9.2040	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
292	61	150440	quant Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	16.1684	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
294	54	148507	Sundaram Large Cap Fund ( Formerly Know as Sundaram Blue Chip Fund)	Equity Scheme - Large Cap Fund	Direct	Growth	\N	21.8245	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
295	55	119160	Tata Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	561.8260	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
296	72	118870	Taurus Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	177.2400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
297	57	141248	Union Largecap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	23.7300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
298	67	120656	UTI - Large Cap Fund	Equity Scheme - Large Cap Fund	Direct	Growth	\N	283.5408	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
299	50	119620	Aditya Birla Sun Life Midcap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	875.7300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
300	46	120505	Axis Midcap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	136.4700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
301	69	150212	Baroda BNP Paribas Mid Cap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	124.9134	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
302	52	119071	DSP Midcap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	160.0220	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
303	63	140228	Edelweiss Mid Cap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	118.9560	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
304	47	118533	Franklin India Mid Cap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	2903.8492	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
306	48	148733	ITI Mid Cap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	23.5430	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
307	64	152002	LIC MF Mid Cap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	31.9207	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
308	3	118668	Nippon India Growth Mid Cap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	4611.2203	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
309	53	125307	PGIM India Midcap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	72.9100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
310	61	120841	Quant Mid Cap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	236.1921	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
311	6	119716	SBI MIDCAP FUND	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	249.7708	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
312	54	119581	Sundaram Mid Cap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	1508.1232	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
313	55	119178	Tata Mid Cap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	492.5189	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
314	72	118872	Taurus Mid Cap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	130.3300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
315	56	154210	TRUSTMF MID CAP FUND	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	11.4600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
316	57	148073	Union Midcap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	53.4000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
317	67	120726	UTI - Mid Cap Fund	Equity Scheme - Mid Cap Fund	Direct	Growth	\N	328.4311	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
318	50	148921	Aditya Birla Sun Life Multi-Cap Fund	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	21.6300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
319	60	153309	Bajaj Finserv Multi Cap Fund	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	11.7340	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
320	51	149303	BANDHAN MULTI CAP FUND	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	17.7430	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
321	58	151443	BANK OF INDIA MULTI CAP FUND	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	19.6900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
322	69	119354	Baroda BNP Paribas Multi Cap Fund	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	315.3681	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
323	63	152094	Edelweiss Multi Cap Fund	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	15.5376	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
324	47	152739	Franklin India Multi Cap Fund	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	10.6106	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
325	2	149368	HDFC Multi Cap Fund	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	18.5000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
326	48	147183	ITI Multi Cap Fund	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	28.6942	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
327	64	150659	LIC MF Multi Cap Fund	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	18.7100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
328	53	152815	PGIM India Multi Cap Fund	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	10.4500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
329	61	120823	Quant Multi Cap Fund	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	690.7462	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
330	6	149882	SBI MultiCap Fund	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	16.8638	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
331	54	149669	Sundaram Multi Cap Fund (Formerly Known as Principal Multi Cap Growth Fund)	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	410.7210	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
332	55	151232	TATA MULTICAP FUND	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	15.2480	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
333	56	153644	TRUSTMF MULTI CAP FUND	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	11.5100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
334	57	150858	Union Multicap Fund	Equity Scheme - Multi Cap Fund	Direct	Growth	\N	17.4900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
335	50	125597	Aditya Birla Sun Life Banking and Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	65.6900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
336	50	149295	Aditya Birla Sun Life Business Cycle Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	16.4200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
337	50	153124	Aditya Birla Sun Life Conglomerate Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.2000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
338	50	119591	Aditya Birla Sun Life Consumption Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	225.9600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
339	50	120539	Aditya Birla Sun Life Digital India Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	180.6700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
340	50	148637	Aditya Birla Sun Life ESG Integration Strategy Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	18.6300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
341	50	119514	Aditya Birla Sun Life Infrastructure Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	114.7000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
342	50	119517	Aditya Birla Sun Life International Equity Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	55.5747	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
343	50	133516	Aditya Birla Sun Life Manufacturing Equity Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	41.2100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
344	50	119646	Aditya Birla Sun Life MNC Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	1318.8100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
345	50	147409	Aditya Birla Sun Life Pharma and Healthcare Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	39.2800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
346	50	147844	Aditya Birla Sun Life PSU Equity Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	37.5200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
347	50	152684	Aditya Birla Sun Life Quant Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.9700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
348	50	148539	Aditya Birla Sun Life Special Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	29.4500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
349	50	152158	Aditya Birla Sun Life Transportation and Logistics Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	16.8200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
350	46	147928	Axis ESG Integration Strategy Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	21.1300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
351	60	153937	Bajaj Finserv Banking and Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.2840	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.014542+05:30	2026-11-01 14:25:58.416667+05:30
360	69	149141	Baroda BNP Paribas Business Cycle Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	16.4459	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
361	69	153225	Baroda BNP Paribas Energy Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.9248	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
362	69	154195	Baroda BNP Paribas ESG Best-in-Class Strategy Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.9743	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
363	69	153604	Baroda BNP Paribas Health and Wellness Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.8071	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
364	69	150266	Baroda BNP Paribas India Consumption Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	32.8694	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
365	69	152470	Baroda BNP Paribas Innovation Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	13.6032	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
366	69	152697	Baroda BNP Paribas Manufacturing Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.3720	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
367	63	152710	Edelweiss Business Cycle Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.0046	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
368	63	153214	Edelweiss Consumption Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.7410	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
369	63	154108	Edelweiss Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	8.9105	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
370	63	142388	Edelweiss Recently Listed IPO Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	34.1356	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
371	63	152437	Edelweiss Technology Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	13.3703	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
372	47	118559	Franklin Asian Equity Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	45.6946	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
373	47	118557	Franklin Build India Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	154.3840	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
374	47	153942	Franklin India Multi-Factor Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.0186	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
375	47	118539	Franklin India Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	276.5772	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
376	47	118537	Franklin India Technology Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	533.8202	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
377	2	148986	HDFC Banking & Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	17.8550	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
378	2	150805	HDFC Business Cycle Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	15.1750	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
379	2	151804	HDFC Consumption Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	13.4720	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
380	2	141924	HDFC Housing Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	21.7590	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
381	2	118979	HDFC Infrastructure Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	48.5820	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
382	2	153620	HDFC INNOVATION FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	11.5210	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
383	2	152600	HDFC Manufacturing Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	11.3300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
384	2	151458	HDFC MNC Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	13.6610	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
385	2	152082	HDFC Pharma and Healthcare Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	21.9520	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
386	2	151901	HDFC Transportation and Logistics Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	19.2330	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
387	5	153684	ICICI Prudential Active Momentum Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.1100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
388	5	120244	ICICI Prudential Banking & Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	141.6500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
389	5	146951	ICICI Prudential Bharat Consumption Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	25.6000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
390	5	148651	ICICI Prudential Business Cycle Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	24.7100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
391	5	147662	ICICI Prudential Commodities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	46.5600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
392	5	153867	ICICI Prudential Conglomerate Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.6200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
393	5	152728	ICICI PRUDENTIAL ENERGY OPPORTUNITIES FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.8100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
394	5	153070	ICICI Prudential Equity Minimum Variance Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.2800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
395	5	148516	ICICI Prudential ESG Exclusionary Strategy Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	21.4600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
396	5	120688	ICICI Prudential Exports & Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	177.7100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
397	5	120587	ICICI Prudential FMCG Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	414.6300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
398	5	150310	ICICI PRUDENTIAL HOUSING OPPORTUNITIES FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	16.9600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
399	5	120621	ICICI Prudential Infrastructure Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	200.5300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
400	5	151580	ICICI Prudential Innovation Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	19.0900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
401	5	147346	ICICI Prudential MNC Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	30.9600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
402	5	150539	ICICI PRUDENTIAL PSU EQUITY FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	21.6900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
403	5	153458	ICICI Prudential Quality Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.4200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
404	5	148600	ICICI Prudential QUANT FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	22.8700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
405	5	153184	ICICI Prudential Rural Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.3300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
406	5	120594	ICICI Prudential Technology Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	205.8400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
407	5	150685	ICICI PRUDENTIAL TRANSPORTATION AND LOGISTICS FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	21.8000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
408	5	120186	ICICI Prudential US Bluechip Equity Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	92.4400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
409	48	149321	ITI Banking and Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	16.1846	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
410	48	153260	ITI Bharat Consumption Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	11.4787	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
411	48	154157	ITI Business Cycle Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.9744	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
412	48	149268	ITI Pharma and Healthcare Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	19.4636	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
413	49	153753	Kotak Active Momentum Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.3290	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
414	49	151384	Kotak Banking and Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	15.8980	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
415	49	150624	Kotak Business Cycle Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	17.5690	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
416	49	152169	Kotak Consumption Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	13.8760	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
417	49	153447	Kotak Energy Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.9000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
418	49	148606	Kotak ESG Exclusionary Strategy Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	17.4810	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
419	49	152214	Kotak Healthcare Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	17.4440	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
420	49	133801	Kotak Infrastructure and Economic Reform Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	79.1120	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
421	49	149841	Kotak Manufacture in India Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	22.2120	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
422	49	152910	Kotak MNC Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	11.8940	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
423	49	147727	Kotak Pioneer Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	37.6340	2026-10-29	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
424	49	151881	Kotak Quant Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	14.1910	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
425	49	153970	Kotak Rural Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.1360	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
426	49	154149	Kotak Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.1900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
427	49	152702	Kotak Special Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.7690	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
428	49	152462	Kotak Technology Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	11.1470	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
429	49	153118	Kotak Transportation & Logistics Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	11.7070	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
430	64	134017	LIC MF Banking and Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	22.0037	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
431	64	153948	LIC MF Consumption Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.1585	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
432	64	152024	LIC MF Healthcare Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	36.3749	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
433	64	120351	LIC MF Infrastructure Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	58.9684	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
434	64	152920	LIC MF Manufacturing Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	11.0464	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
435	64	154244	LIC MF Technology Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	11.3270	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
436	4	153364	Motilal Oswal Active Momentum Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	13.8480	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
437	4	152964	Motilal Oswal Digital India Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.5010	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
438	4	152965	Motilal Oswal Digital India Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.5007	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
439	4	154142	Motilal Oswal Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.2073	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
440	4	153484	Motilal Oswal Infrastructure Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	12.4244	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
441	4	153258	Motilal Oswal Innovation Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	13.6151	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
442	4	152694	Motilal Oswal Quant Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.6067	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
443	4	153558	Motilal Oswal Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	11.4011	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
444	4	153749	Motilal Oswal Special Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	11.9933	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
445	3	152033	Nippon India Innovation Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	14.3542	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
446	3	118769	Nippon India Quant Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	74.8384	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
447	61	151791	quant BFSI Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	19.1437	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
448	61	151757	quant Business Cycle Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	16.3300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
449	61	152255	quant Commodities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	13.8228	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
450	61	152336	quant Consumption Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.9157	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
451	61	148564	quant ESG Integration Strategy Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	40.0545	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.052954+05:30	2026-11-01 14:25:58.450957+05:30
462	6	133859	SBI BANKING & FINANCIAL SERVICES FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	46.5579	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
463	6	119705	SBI COMMA FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	117.6808	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
464	6	120575	SBI CONSUMPTION OPPORTUNITIES FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	299.4350	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
465	6	152417	SBI Energy Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.4009	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
466	6	146643	SBI Equity Minimum Variance Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	23.3056	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
467	6	119709	SBI ESG Exclusionary Strategy Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	251.8472	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
468	6	119783	SBI HEALTHCARE OPPORTUNITIES FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	588.1497	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
469	6	119700	SBI INFRASTRUCTURE FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	51.6371	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
470	6	152776	SBI Innovative Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.6259	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
471	6	119711	SBI MNC FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	426.2208	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
472	6	119732	SBI PSU FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	35.3664	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
473	6	154177	SBI Quality Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.1984	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
474	6	153154	SBI Quant Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.0020	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
475	6	120578	SBI TECHNOLOGY OPPORTUNITIES FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	236.3973	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
476	71	153076	Shriram Multi Sector Rotation Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	7.8462	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
477	54	152677	Sundaram Business Cycle Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.6418	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
478	54	119595	Sundaram Consumption Fund (Formerly Known as Sundaram Rural and Consumption Fund)	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	99.1579	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
479	54	119597	Sundaram Financial Services Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	114.2636	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
480	54	129212	Sundaram Infrastructure Advantage Fund (Erstwhile Sundaram Capex Opportunities)	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	100.8920	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
481	54	153669	Sundaram Multi-Factor Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.4025	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
482	54	144835	Sundaram Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	37.7304	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
483	55	135793	Tata Banking & Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	47.9159	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
484	55	149071	Tata Business Cycle Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	18.5704	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
485	55	135800	Tata Digital India Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	49.2081	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
486	55	119172	Tata Ethical Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	403.1795	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
487	55	150532	TATA HOUSING OPPORTUNITIES FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	14.9723	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
488	55	135805	Tata India Consumer Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	52.0433	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
489	55	153055	Tata India Innovation Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	10.0152	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
490	55	135810	Tata India Pharma & Healthcare Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	37.7655	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
491	55	119243	Tata Infrastructure Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	183.5728	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
492	55	135813	Tata Resources & Energy Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	53.8411	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
493	72	118868	Taurus Banking & Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	56.3400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
494	72	118876	Taurus Ethical Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	136.0100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
495	72	118879	Taurus Infrastructure Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	61.3800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
496	65	153895	THE WEALTH COMPANY ETHICAL FUND	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.0819	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
497	57	153109	Union Active Momentum Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.7700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
498	57	152409	Union Business Cycle Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	11.4800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
499	57	154020	Union Consumption Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	9.5600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
500	57	151905	Union Innovation & Opportunities Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	16.0200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
501	67	120733	UTI - Banking and Financial Services Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	212.5658	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
502	67	120782	UTI - Healthcare Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	375.0929	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
503	67	120728	UTI - Infrastructure Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	143.5852	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
504	67	120682	UTI - MNC Fund	Equity Scheme - Sectoral/ Thematic	Direct	Growth	\N	420.1512	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
505	73	154215	Abakkus Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	11.5700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
506	50	119556	Aditya Birla Sun Life Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	107.6267	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
507	60	153612	Bajaj Finserv Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	10.6740	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
508	51	147946	BANDHAN Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	53.2280	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
509	58	145678	BANK OF INDIA SMALL CAP FUND	Equity Scheme - Small Cap Fund	Direct	Growth	\N	61.8300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
510	69	152128	Baroda BNP Paribas Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	13.7399	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
511	52	119212	DSP Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	237.2260	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
512	63	146196	Edelweiss Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	49.1220	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
513	47	118525	Franklin India Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	185.1973	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
514	2	130503	HDFC Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	148.6150	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
515	48	147919	ITI Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	36.0751	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
516	49	120164	Kotak Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	300.8370	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
517	64	152004	LIC MF Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	37.1474	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
518	4	152237	Motilal Oswal Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	16.4684	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
520	53	149019	PGIM India Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	18.8100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
521	61	120828	Quant Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	297.7240	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
522	59	152107	QUANTUM SMALL CAP FUND	Equity Scheme - Small Cap Fund	Direct	Growth	\N	12.8900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
523	6	125497	SBI SMALL CAP FUND	Equity Scheme - Small Cap Fund	Direct	Growth	\N	197.8812	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
524	54	119589	Sundaram Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	305.5410	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
525	54	119588	Sundaram Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	37.6557	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
526	55	145206	Tata Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	39.9037	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
527	65	154269	The Wealth Company Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	10.8854	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
528	56	152939	TRUSTMF SMALL CAP FUND	Equity Scheme - Small Cap Fund	Direct	Growth	\N	13.3300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
529	57	129649	Union Small Cap Fund	Equity Scheme - Small Cap Fund	Direct	Growth	\N	62.5800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
530	51	118481	Bandhan Value Fund	Equity Scheme - Value Fund	Direct	Growth	\N	162.2460	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
531	69	151755	Baroda BNP Paribas Value Fund	Equity Scheme - Value Fund	Direct	Growth	\N	13.4865	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
532	52	148595	DSP Value Fund	Equity Scheme - Value Fund	Direct	Growth	\N	23.7340	2026-10-29	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
533	47	118494	Templeton India Value Fund	Equity Scheme - Value Fund	Direct	Growth	\N	733.0628	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
534	2	118935	HDFC Value Fund	Equity Scheme - Value Fund	Direct	Growth	\N	848.8480	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
535	5	120323	ICICI Prudential Value Fund (erstwhile Value Discovery Fund)	Equity Scheme - Value Fund	Direct	Growth	\N	484.9800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
536	48	148972	ITI Value Fund	Equity Scheme - Value Fund	Direct	Growth	\N	17.2183	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
537	64	152018	LIC MF Value Fund	Equity Scheme - Value Fund	Direct	Growth	\N	29.4622	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
538	3	118784	Nippon India Value Fund	Equity Scheme - Value Fund	Direct	Growth	\N	226.8504	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
539	61	149335	Quant Value Fund	Equity Scheme - Value Fund	Direct	Growth	\N	22.0122	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
540	59	103490	Quantum Value Fund	Equity Scheme - Value Fund	Direct	Growth	\N	119.4700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
541	54	119549	Sundaram Value Fund	Equity Scheme - Value Fund	Direct	Growth	\N	211.7524	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
542	55	119231	Tata Value Fund	Equity Scheme - Value Fund	Direct	Growth	\N	375.8761	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
543	57	145473	Union Value Fund	Equity Scheme - Value Fund	Direct	Growth	\N	28.9600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
544	51	154600	Bandhan Contra Fund	Equity Schemes - Contra Fund	Direct	Growth	\N	9.5804	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
545	5	154740	ICICI Prudential Contra Fund	Equity Schemes - Contra Fund	Direct	Growth	\N	9.8100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
546	75	120348	Invesco India Contra Fund	Equity Schemes - Contra Fund	Direct	Growth	\N	152.3400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
547	5	129312	ICICI Prudential Dividend Yield Fund	Equity Schemes - Dividend Yield Fund	Direct	Growth	\N	55.4700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
548	67	120749	UTI - Dividend Yield Fund	Equity Schemes - Dividend Yield Fund	Direct	Growth	\N	182.7713	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
549	76	154556	WhiteOak Capital Dividend Yield Fund	Equity Schemes - Dividend Yield Fund	Direct	Growth	\N	9.8420	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
550	46	120503	Axis ELSS- Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	106.8197	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
551	60	153201	Bajaj Finserv ELSS - Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	11.2040	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.101404+05:30	2026-11-01 14:25:58.487151+05:30
557	78	141808	Groww ELSS Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	20.9900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
558	2	119060	HDFC ELSS - Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	1434.9150	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
559	79	151078	HSBC ELSS Tax saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	146.3670	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
560	5	120592	ICICI Prudential ELSS - Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	985.7800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
561	75	120416	Invesco India ELSS Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	143.2600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
562	80	120494	JM ELSS - Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	57.2605	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
563	64	120270	LIC MF ELSS Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	161.5523	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
564	68	139781	Mahindra Manulife ELSS Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	30.9817	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
565	81	135781	Mirae Asset ELSS Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	53.9810	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
566	3	118803	Nippon India ELSS Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	137.8771	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
567	82	151611	NJ ELSS Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	13.8300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
568	83	150838	Samco ELSS Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	13.0100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
569	55	132756	Tata ELSS - Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	50.6817	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
570	76	150587	WhiteOak Capital ELSS Tax Saver Fund	Equity Schemes - ELSS- Tax Saver Fund	Direct	Growth	\N	18.4110	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
571	84	151796	360 ONE Flexicap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	16.3449	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
572	85	154518	AlphaGrep Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	9.5858	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
573	46	141925	Axis Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	30.0800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
574	77	118275	Canara Robeco Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	371.2800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
575	86	152135	Helios Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	15.4100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
576	79	120046	HSBC Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	248.8011	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
577	5	148990	ICICI Prudential Flexi Cap fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	20.7900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
578	75	149763	Invesco India Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	19.9700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
579	87	153859	JioBlackRock Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	9.3435	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
580	80	120492	JM Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	108.0429	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
581	49	120166	Kotak Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	91.7330	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
582	68	149104	Mahindra Manulife Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	16.3717	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
583	81	151412	Mirae Asset Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	16.3840	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
584	82	151917	NJ Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	12.9700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
585	59	154515	Quantum Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	9.4700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
586	76	150346	WhiteOak Capital Flexi Cap Fund	Equity Schemes - Flexi Cap Fund	Direct	Growth	\N	18.2450	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
587	84	131580	360 ONE Focused Fund	Equity Schemes - Focused Fund	Direct	Growth	\N	54.1948	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
588	46	120468	Axis Focused Fund	Equity Schemes - Focused Fund	Direct	Growth	\N	62.1000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
589	77	148883	Canara Robeco Focused Fund	Equity Schemes - Focused Fund	Direct	Growth	\N	20.4000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
590	79	148411	HSBC Focused Fund	Equity Schemes - Focused Fund	Direct	Growth	\N	27.7285	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
591	5	120722	ICICI Prudential Focused Fund	Equity Schemes - Focused Fund	Direct	Growth	\N	104.5800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
592	75	148481	Invesco India Focused Fund	Equity Schemes - Focused Fund	Direct	Growth	\N	31.6000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
593	80	120488	JM Focused Fund	Equity Schemes - Focused Fund	Direct	Growth	\N	22.3632	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
594	68	148567	Mahindra Manulife Focused Fund	Equity Schemes - Focused Fund	Direct	Growth	\N	27.6996	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
595	81	147206	Mirae Asset Focused Fund	Equity Schemes - Focused Fund	Direct	Growth	\N	26.8390	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
596	67	149091	UTI Focused Fund (30 stocks)	Equity Schemes - Focused Fund	Direct	Growth	\N	15.9407	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
597	46	145110	Axis Large & Mid Cap Fund	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	37.2000	2026-10-29	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
598	60	152408	Bajaj Finserv Large & Mid Cap Fund	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	12.0450	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
599	77	118278	Canara Robeco Large and Mid Cap Fund	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	282.1600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
600	2	130498	HDFC Large & Mid Cap Fund	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	344.9390	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
601	86	152941	Helios Large & Mid Cap Fund	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	11.0700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
602	79	146772	HSBC Large & Mid Cap Fund	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	31.5070	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
603	75	120357	Invesco India Large & Mid Cap Fund	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	125.0500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
604	80	153629	JM Large & Mid Cap Fund	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	10.1963	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
605	49	120158	Kotak Large & Mid Cap Fund	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	382.2640	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
606	68	147840	Mahindra Manulife Large & Mid Cap Fund	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	29.8636	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
607	81	118834	Mirae Asset Large & Midcap Fund	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	166.9460	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
608	83	153534	Samco Large & Mid Cap Fund	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	9.0500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
609	56	154433	TRUSTMF LARGE & MIDCAP FUND	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	9.6900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
610	76	152226	WhiteOak Capital Large & Mid Cap Fund	Equity Schemes - Large & Mid Cap Fund	Direct	Growth	\N	13.6920	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
611	46	120465	Axis Large Cap Fund	Equity Schemes - Large Cap Fund	Direct	Growth	\N	67.6000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
612	77	118269	Canara Robeco Large Cap Fund	Equity Schemes - Large Cap Fund	Direct	Growth	\N	69.3500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
614	79	120030	HSBC Large Cap Fund	Equity Schemes - Large Cap Fund	Direct	Growth	\N	513.7904	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
615	75	120392	Invesco India Large Cap Fund	Equity Schemes - Large Cap Fund	Direct	Growth	\N	84.4000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
616	87	154307	JioBlackRock Large Cap Fund	Equity Schemes - Large Cap Fund	Direct	Growth	\N	9.4165	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
617	80	120490	JM Large Cap Fund	Equity Schemes - Large Cap Fund	Direct	Growth	\N	171.6690	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
618	68	146549	Mahindra Manulife Large Cap Fund	Equity Schemes - Large Cap Fund	Direct	Growth	\N	24.2171	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
619	81	118825	Mirae Asset Large Cap Fund	Equity Schemes - Large Cap Fund	Direct	Growth	\N	121.4600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
620	83	153239	Samco Large Cap Fund	Equity Schemes - Large Cap Fund	Direct	Growth	\N	8.9000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
621	76	150797	WhiteOak Capital Large Cap Fund	Equity Schemes - Large Cap Fund	Direct	Growth	\N	15.1870	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
622	51	150404	BANDHAN MID CAP FUND	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	19.3330	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
623	58	153728	BANK OF INDIA MID CAP FUND	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	9.9500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
624	77	150817	Canara Robeco Mid Cap Fund	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	18.0400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
625	86	153326	Helios Mid Cap Fund	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	13.2000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
626	79	151036	HSBC Midcap Fund	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	502.2936	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
627	5	120381	ICICI Prudential Mid Cap Fund	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	351.9200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
628	75	120403	Invesco India Mid Cap Fund	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	223.8700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
629	80	150815	JM Mid Cap Fund	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	20.7892	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
630	49	119775	Kotak Mid Cap Fund	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	155.0110	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
631	68	142110	Mahindra Manulife Mid Cap Fund	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	37.4970	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
632	81	147445	Mirae Asset Midcap Fund	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	40.2240	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
633	83	154114	Samco Mid Cap Fund	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	9.5300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
634	65	154481	The Wealth Company Mid Cap Fund	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	9.0487	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
635	76	150584	WhiteOak Capital Mid Cap Fund	Equity Schemes - Mid Cap Fund	Direct	Growth	\N	21.9820	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
636	46	149383	Axis Multicap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	20.1200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
637	77	151824	Canara Robeco Multi Cap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	14.7000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
638	52	152310	DSP Multi Cap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	11.8920	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
639	78	153034	Groww Multicap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	11.9435	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
640	79	151290	HSBC Multi Cap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	19.8555	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
641	5	120599	ICICI Prudential Multi Cap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	878.4100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
642	75	120413	Invesco India Multi Cap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	150.8400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
643	49	149185	Kotak Multi Cap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	20.3240	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
644	68	141226	Mahindra Manulife Multi Cap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	43.5143	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
645	81	151810	Mirae Asset Multicap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	14.2990	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
646	3	118650	Nippon India Multi Cap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	309.7157	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
647	83	152847	Samco Multi Cap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	9.0600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
648	65	154663	The Wealth Company Multi Cap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	9.5108	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
649	67	153515	UTI Multi Cap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	10.2135	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
650	76	152071	WhiteOak Capital Multi Cap Fund	Equity Schemes - Multi Cap Fund	Direct	Growth	\N	16.0750	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
651	51	151816	BANDHAN FINANCIAL SERVICES FUND	Equity Schemes - Sectoral Fund	Direct	Growth	\N	14.5610	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.145375+05:30	2026-11-01 14:25:58.527344+05:30
654	51	150716	BANDHAN TRANSPORTATION AND LOGISTICS FUND	Equity Schemes - Sectoral Fund	Direct	Growth	\N	19.9690	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
655	77	154250	Canara Robeco Banking and Financial Services Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	10.2600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
656	52	152206	DSP Banking & Financial Services Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	14.1830	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
657	52	145454	DSP Healthcare Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	50.0020	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
658	78	152254	Groww Banking & Financial Services Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	12.1779	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
659	86	152679	Helios Financial Services Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	11.0000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
660	79	151040	HSBC Infrastructure Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	53.7588	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
661	75	120385	Invesco India Financial Services Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	166.8200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
662	75	154547	Invesco India Pharma and Healthcare Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	9.6600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
663	75	152863	Invesco India Technology Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	10.2200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
664	68	153674	MahindraManulife Banking & Financial Services Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	10.1552	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
665	3	118589	Nippon India Banking & Financial Services Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	653.7406	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
666	3	118759	Nippon India Pharma Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	625.4566	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
667	3	118763	Nippon India Power & Infra Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	381.7153	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
668	76	152321	WhiteOak Capital Banking & Financial Services Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	12.5270	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
669	76	152915	WhiteOak Capital Digital Bharat Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	10.5420	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
670	76	152349	WhiteOak Capital Pharma and Healthcare Fund	Equity Schemes - Sectoral Fund	Direct	Growth	\N	17.4410	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
671	46	125354	Axis Small Cap Fund	Equity Schemes - Small Cap Fund	Direct	Growth	\N	126.9700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
672	77	146130	Canara Robeco Small Cap Fund	Equity Schemes - Small Cap Fund	Direct	Growth	\N	41.7300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
673	78	154063	Groww Small Cap Fund	Equity Schemes - Small Cap Fund	Direct	Growth	\N	12.0872	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
674	86	153912	Helios Small Cap Fund	Equity Schemes - Small Cap Fund	Direct	Growth	\N	10.8700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
675	5	120591	ICICI Prudential Small Cap Fund	Equity Schemes - Small Cap Fund	Direct	Growth	\N	95.7000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
676	75	145137	Invesco India Small Cap Fund	Equity Schemes - Small Cap Fund	Direct	Growth	\N	51.1000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
677	80	152614	JM Small Cap Fund	Equity Schemes - Small Cap Fund	Direct	Growth	\N	11.0434	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
678	68	150915	Mahindra Manulife Small Cap Fund	Equity Schemes - Small Cap Fund	Direct	Growth	\N	22.3851	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
679	81	153196	Mirae Asset Small Cap Fund	Equity Schemes - Small Cap Fund	Direct	Growth	\N	11.9570	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
680	83	153868	Samco Small Cap Fund	Equity Schemes - Small Cap Fund	Direct	Growth	\N	12.1500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
681	67	148618	UTI Small Cap Fund	Equity Schemes - Small Cap Fund	Direct	Growth	\N	27.6725	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
682	84	149318	360 ONE QUANT FUND	Equity Schemes - Thematic Fund	Direct	Growth	\N	18.7383	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
683	46	151368	Axis Business Cycles Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	16.8600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
684	46	152805	Axis Consumption Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	9.0300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
685	46	152202	Axis India Manufacturing Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	15.9500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
686	46	148634	Axis Innovation Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	22.1800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
687	46	153083	Axis Momentum Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	8.6400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
688	46	148993	Axis Quant Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	15.8700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
689	46	153624	Axis Services Opportunities Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	9.4600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
690	51	152878	Bandhan Business Cycle Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	9.5390	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
691	51	152607	BANDHAN INNOVATION FUND	Equity Schemes - Thematic Fund	Direct	Growth	\N	15.3900	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
692	51	153722	Bandhan Multi-Factor Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	8.9170	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
693	69	154490	Baroda BNP Paribas Services Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	9.5280	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
694	77	118273	Canara Robeco Consumption Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	119.1400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
695	77	118267	Canara Robeco Infrastructure Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	175.0500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
696	77	152450	Canara Robeco Manufacturing Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	13.3000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
697	52	153121	DSP Business Cycle Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	10.0480	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
698	52	119247	DSP India T.I.G.E.R. Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	364.6350	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
699	52	119028	DSP Natural Resources And New Energy Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	114.3410	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
700	52	147306	DSP Quant Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	21.1220	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
701	2	151750	HDFC Defence Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	28.8550	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
702	2	152059	HDFC Technology Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	12.6380	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
703	79	151142	HSBC Business Cycles Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	45.3880	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
704	79	152032	HSBC Consumption Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	14.8360	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
705	79	153266	HSBC Financial Services fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	11.7736	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
706	79	152829	HSBC India Export Opportunities Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	11.5099	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
707	75	153291	Invesco India Business Cycle Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	14.2500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
708	75	153900	Invesco India Consumption Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	10.7300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
709	75	148751	Invesco India ESG Integration Strategy Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	17.9800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
710	75	120405	Invesco India Infrastructure Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	74.6200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
711	75	152756	Invesco India Manufacturing Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	11.6200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
712	75	120395	Invesco India PSU Equity Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	71.5100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
713	87	154082	JioBlackRock Sector Rotation Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	9.4294	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
714	68	152045	Mahindra Manulife Business Cycle Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	15.0702	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
715	68	145356	Mahindra Manulife Consumption Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	23.5152	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
716	68	154121	Mahindra Manulife Innovation Opportunities Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	10.4527	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
717	68	152672	Mahindra Manulife Manufacturing Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	10.3937	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
718	81	148623	Mirae Asset Banking and Financial Services Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	21.9350	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
719	81	118837	Mirae Asset Great Consumer Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	106.4590	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
720	81	143783	Mirae Asset Healthcare Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	51.6600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
721	81	153983	Mirae Asset Infrastructure Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	10.7850	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
722	4	154668	Motilal Oswal Quality Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	9.9672	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
723	3	153274	Nippon India Active Momentum Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	12.2652	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
724	3	118724	Nippon India Consumption Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	204.4585	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
725	3	130860	Nippon India Japan Equity Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	31.0584	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
726	3	153693	Nippon India MNC Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	9.8804	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
727	3	149329	Nippon India Taiwan Equity Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	31.8560	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
728	3	134923	Nippon India US Equity Opportunities Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	46.5135	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
729	82	154451	NJ Momentum Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	9.6000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
730	53	153039	PGIM India Healthcare Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	12.1000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
731	83	151753	Samco Active Momentum Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	15.5000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
732	83	149450	Samco Flexi Cap Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	9.4700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
733	83	152586	Samco Special Opportunities Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	8.9900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
734	67	120780	UTI - India Consumer Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	59.0697	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
735	67	120731	UTI - Transportation and Logistics Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	322.6038	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
736	67	152087	UTI Innovation Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	11.1882	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
737	67	153204	UTI Quant Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	10.1645	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
738	76	154161	WhiteOak Capital Consumption Opportunities Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	9.8770	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
739	76	152962	WhiteOak Capital ESG Best-In-Class Strategy Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	9.9120	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
740	76	153189	WhiteOak Capital Quality Equity Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	9.9740	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
741	76	152644	WhiteOak Capital Special Opportunities Fund	Equity Schemes - Thematic Fund	Direct	Growth	\N	14.4690	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
742	46	149166	Axis Value Fund	Equity Schemes - Value Fund	Direct	Growth	\N	20.6800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
743	58	154693	BANK OF INDIA VALUE FUND	Equity Schemes - Value Fund	Direct	Growth	\N	9.8100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
744	77	149085	Canara Robeco Value Fund	Equity Schemes - Value Fund	Direct	Growth	\N	18.1500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
745	78	135341	Groww Value Fund	Equity Schemes - Value Fund	Direct	Growth	\N	31.2019	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
746	79	151113	HSBC Value Fund	Equity Schemes - Value Fund	Direct	Growth	\N	119.8839	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
747	80	120486	JM Value Fund	Equity Schemes - Value Fund	Direct	Growth	\N	100.8578	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
748	68	153303	Mahindra Manulife Value Fund	Equity Schemes - Value Fund	Direct	Growth	\N	11.8478	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
749	82	154456	NJ Value Fund	Equity Schemes - Value Fund	Direct	Growth	\N	9.1100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
750	67	120751	UTI Value Fund	Equity Schemes - Value Fund	Direct	Growth	\N	173.1197	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
751	71	152741	Shriram Nifty 1D Rate Liquid ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	1128.4646	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.192389+05:30	2026-11-01 14:25:58.580668+05:30
754	67	152368	UTI Nifty 5 yr Benchmark G-Sec ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	65.4440	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
755	88	152327	Zerodha Nifty 1D Rate Liquid ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	116.6806	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
756	88	153811	Zerodha Nifty 8-13 Yr G-Sec ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	29.7708	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
757	84	154366	360 ONE MSCI India ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	9.5568	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
758	2	154765	HDFC FTSE India Equity ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	30.6686	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
759	67	146388	UTI - BSE Sensex Next 50 Exchange Traded Fund	Exchange Traded Funds (ETFs	Direct	Growth	\N	87.2582	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
760	67	141665	UTI - Nifty Next 50 Exchange Traded Fund	Exchange Traded Funds (ETFs	Direct	Growth	\N	73.2419	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
761	67	135321	UTI BSE Sensex ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	826.1591	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
762	67	135320	UTI Nifty 50 ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	255.9799	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
763	67	148173	UTI Nifty Bank ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	56.6349	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
764	67	152355	UTI Nifty IT ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	344.1677	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
765	67	152050	UTI Nifty Midcap 150 Exchange Traded Fund	Exchange Traded Funds (ETFs	Direct	Growth	\N	212.9817	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
766	88	152667	Zerodha Nifty 100 ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	10.0890	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
767	88	153905	Zerodha Nifty 50 ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	9.2744	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
768	88	152668	Zerodha Nifty Midcap 150 ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	10.6127	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
769	88	154764	Zerodha Nifty Next 100 ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	9.9982	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
770	88	153837	Zerodha Nifty Smallcap 100 ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	10.4784	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
771	84	153357	360 ONE Gold ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	135.9809	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
772	89	153933	Choice Gold ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	138.2485	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
773	67	105463	UTI - Gold Exchange Traded Fund	Exchange Traded Funds (ETFs	Direct	Growth	\N	117.0952	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
774	88	152476	Zerodha Gold ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	21.8983	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
775	84	153415	360 ONE Silver ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	178.4341	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
776	61	154625	quant Silver ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	18.3755	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
777	67	151730	UTI Silver Exchange Traded Fund	Exchange Traded Funds (ETFs	Direct	Growth	\N	175.1683	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
778	88	153413	Zerodha Silver ETF	Exchange Traded Funds (ETFs	Direct	Growth	\N	18.3140	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
779	50	149780	Aditya Birla Sun Life Silver ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	28.1831	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
780	85	154565	ALPHAGREP LIQUID OMNI FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	1013.1142	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
781	46	154078	Axis Gold and Silver Passive FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.4274	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
782	46	120473	Axis Gold Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	43.8739	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
783	46	147889	Axis Income Plus Arbitrage Omni FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	15.7710	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
784	46	153924	Axis Income Plus Arbitrage Passive FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.5968	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
785	46	149847	Axis Multi Factor Passive FoF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	14.6445	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
786	46	153960	Axis Multi-Asset Omni FoF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.4522	2026-10-29	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
787	46	150615	Axis Silver Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	31.1744	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
788	69	153795	Baroda BNP Paribas Gold ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	13.8865	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
789	69	153552	Baroda BNP Paribas Multi Asset Active Fund of Funds	Fund of Funds Scheme (Domestic	Direct	Growth	\N	11.2152	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
790	78	154200	Groww BSE Hospitals ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.6397	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
791	78	153745	Groww BSE Power ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.4323	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
792	78	152980	Groww Gold ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	17.0910	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
793	78	154028	Groww Multi Asset Omni FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.8613	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
794	78	153328	Groww Nifty 200 ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.8788	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
795	78	153453	Groww Nifty 500 Momentum 50 ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.2018	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
796	78	153908	Groww Nifty Capital Markets ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	11.0159	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
797	78	152770	Groww Nifty EV & New Age Automotive ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	8.9575	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
798	78	152925	Groww Nifty India Defence ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	12.7781	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
799	78	153626	Groww Nifty India Internet ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.7463	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
800	78	154164	Groww Nifty PSE ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	8.8366	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
801	78	153525	Groww Silver ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	17.7174	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
802	2	154355	HDFC GOLD SILVER PASSIVE FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	8.7733	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
803	2	154505	HDFC Nifty Metal ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	8.9833	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
804	79	129200	HSBC Aggressive Hybrid Active FOF (erstwhile HSBC Managed Solutions India - Growth fund)	Fund of Funds Scheme (Domestic	Direct	Growth	\N	43.7914	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
805	79	154295	HSBC Gold ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.5899	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
806	79	129197	HSBC Income Plus Arbitrage Active FOF (erstwhile HSBC Managed Solution India - Conservative Plan)	Fund of Funds Scheme (Domestic	Direct	Growth	\N	24.2224	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
807	79	129193	HSBC Multi Asset Active FOF (erstwhile HSBC Managed Solutions India - Moderate Fund)	Fund of Funds Scheme (Domestic	Direct	Growth	\N	42.2628	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
808	75	120531	Invesco India Gold ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	40.6723	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
809	75	153697	Invesco India Income Plus Arbitrage Active Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	1062.0839	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
810	87	154802	JioBlackRock Income Plus Arbitrage Omni FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.0126	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
811	49	154574	Kotak Diversified Equity All Cap Omni FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.3860	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
812	49	154316	Kotak Multi Asset Active FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.5870	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
813	49	154730	Kotak Multi Sector Omni FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.0700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
814	68	154007	Mahindra Manulife Income Plus Arbitrage Active FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.4722	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
815	81	153380	Mirae Asset BSE 200 Equal Weight ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.9010	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
816	81	154187	Mirae Asset BSE India Defence ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.7930	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
817	81	154474	Mirae Asset BSE Midcap 150 Momentum 30 ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.7560	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
818	81	153385	Mirae Asset BSE Select IPO ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.9650	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
819	81	148500	Mirae Asset Diversified Equity Allocator Passive FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	23.8210	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
820	81	153007	Mirae Asset Gold ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	17.5990	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
821	81	153812	Mirae Asset Gold Silver Passive FoF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	14.5470	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
822	81	149381	Mirae Asset Hang Seng TECH ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.4660	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
823	81	153638	Mirae Asset Income plus Arbitrage Active FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.6460	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
824	81	153816	Mirae Asset Multi Factor Passive FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.2310	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
825	81	148574	Mirae Asset Nifty 100 ESG Sector Leaders Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	17.2950	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
826	81	149790	Mirae Asset Nifty India Manufacturing ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	18.9680	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
827	81	153192	Mirae Asset Nifty India New Age Consumption ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.1520	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
828	81	154216	Mirae Asset Nifty Metal ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.5110	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
829	81	152645	Mirae Asset Nifty MidSmallcap400 Momentum Quality 100 ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.8690	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
830	81	152459	Mirae Asset Nifty Smallcap 250 Momentum Quality 100 ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.1230	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
831	81	152718	Mirae Asset Nifty200 Alpha 30 ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	8.5840	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
832	81	148928	Mirae Asset NYSE FANG + ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	48.5260	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
833	81	149170	Mirae Asset S&P 500 Top 50 ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	34.8570	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
834	81	154279	Mirae Asset Silver ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	8.1230	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
835	3	154646	Nippon India Income Plus Arbitrage Omni Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.0651	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
836	61	154658	quant Income Plus Arbitrage Active FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.0896	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
837	6	154526	SBI Nifty Midcap 150 Momentum 50 ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.2916	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
838	6	154760	SBI Nifty200 Value 30 ETF FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.8167	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
839	71	154727	Shriram Gold ETF Passive FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.5160	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
840	55	154409	Tata Multi Sector Passive FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.3739	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
841	67	150714	UTI Gold ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	26.7954	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
842	67	153442	UTI Income Plus Arbitrage Active Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.9116	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
843	67	151731	UTI Silver ETF Fund of Fund	Fund of Funds Scheme (Domestic	Direct	Growth	\N	23.1743	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
844	76	154770	WhiteOak Capital Diversified Equity Small Cap Active FOF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	9.6860	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
845	88	153011	Zerodha Gold ETF FoF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	18.2045	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
846	88	153757	Zerodha Multi Asset Passive FoF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	10.8149	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
847	88	153656	Zerodha Silver ETF FoF	Fund of Funds Scheme (Domestic	Direct	Growth	\N	16.4883	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
848	51	140382	Bandhan Aggressive Hybrid Fund	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	31.0960	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
849	52	119019	DSP Aggressive Hybrid Fund	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	383.6580	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
850	63	118624	Edelweiss Aggressive Hybrid Fund	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	73.7500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
851	47	118546	Franklin India Aggressive Hybrid Fund	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	293.4830	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.231897+05:30	2026-11-01 14:25:58.621597+05:30
854	64	120261	LIC MF Aggressive Hybrid Fund	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	222.9218	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
855	70	143163	Navi Aggressive Hybrid Fund	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	24.9102	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
856	53	138386	PGIM India Aggressive Hybrid Equity Fund	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	150.5600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
857	61	120819	Quant Aggressive Hybrid Fund	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	494.8294	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
858	54	149601	Sundaram Aggressive Hybrid Fund (Formerly Known as Principal Hybrid Equity Fund)	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	177.4567	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
859	55	119053	Tata Aggressive Hybrid Fund	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	472.4069	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
860	57	148592	Union Aggressive Hybrid Fund	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	19.1800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
861	67	120674	UTI Aggressive Hybrid Fund	Hybrid Scheme - Aggressive Hybrid Fund	Direct	Growth	\N	421.1838	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
862	50	119526	ADITYA BIRLA SUN LIFE ARBITRAGE FUND	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	31.1818	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
863	60	152077	Bajaj Finserv Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	12.3580	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
864	51	118474	BANDHAN Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	38.1239	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
865	58	143614	BANK OF INDIA ARBITRAGE FUND	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	15.6042	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
866	69	150251	BARODA BNP PARIBAS ARBITRAGE FUND	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	18.3986	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
867	62	154236	Capitalmind Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	10.3913	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
868	52	142283	DSP Arbitrage fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	16.9850	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
869	63	130206	Edelweiss Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	22.6277	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
870	47	153043	Franklin India Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	11.4236	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
871	2	129052	HDFC Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	21.9330	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
872	48	147617	ITI Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	14.7034	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
873	49	119771	Kotak Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	43.5996	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
874	64	145895	LIC MF Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	15.7080	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
875	4	153187	Motilal Oswal Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	11.3664	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
876	3	118585	Nippon India Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	31.2108	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
877	74	153979	Old Bridge Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	10.6203	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
878	1	152109	Parag Parikh Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	12.2389	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
879	61	153426	quant Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	11.1864	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
880	54	149550	Sundaram Arbitrage Fund(Formerly Known as Prinicpal Arbitrage Fund)	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	16.6001	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
881	55	145724	Tata Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	16.4618	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
882	56	153804	TRUSTMF ARBITRAGE FUND	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	10.7554	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
883	57	146297	Union Arbitrage Fund	Hybrid Scheme - Arbitrage Fund	Direct	Growth	\N	15.7805	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
884	5	154417	ICICI Prudential Balanced Hybrid Fund	Hybrid Scheme - Balanced Hybrid Fund	Direct	Growth	\N	9.7400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
885	51	118491	BANDHAN CONSERVATIVE HYBRID FUND	Hybrid Scheme - Conservative Hybrid Fund	Direct	Growth	\N	36.9756	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
886	47	118574	Franklin India Conservative Hybrid Fund	Hybrid Scheme - Conservative Hybrid Fund	Direct	Growth	\N	101.5256	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
887	64	120276	LIC MF Conservative Hybrid Fund	Hybrid Scheme - Conservative Hybrid Fund	Direct	Growth	\N	92.7151	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
888	3	118726	Nippon India Conservative Hybrid Fund (Existing number of Segregated Portfolios - 1)	Hybrid Scheme - Conservative Hybrid Fund	Direct	Growth	\N	68.9467	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
889	3	148143	Nippon India Conservative Hybrid Fund (Existing number of Segregated Portfolios - 1)	Hybrid Scheme - Conservative Hybrid Fund	Direct	Growth	\N	4.0808	2020-07-10	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
890	1	148958	Parag Parikh Conservative Hybrid Fund	Hybrid Scheme - Conservative Hybrid Fund	Direct	Growth	\N	15.8491	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
891	6	119839	SBI CONSERVATIVE HYBRID FUND	Hybrid Scheme - Conservative Hybrid Fund	Direct	Growth	\N	82.8503	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
892	54	119635	Sundaram Conservative Hybrid Fund (Formerly Known as Sundaram Debt Oriented Hybrid Fund)	Hybrid Scheme - Conservative Hybrid Fund	Direct	Growth	\N	32.3630	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
893	50	131670	Aditya Birla Sun Life Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	126.8600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
894	60	152194	Bajaj Finserv Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	11.7810	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
895	51	131355	BANDHAN Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	28.9120	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
896	58	127850	BANK OF INDIA BALANCED ADVANTAGE FUND	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	27.6151	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
897	52	126393	DSP Dynamic Asset Allocation Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	32.5290	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
898	63	118615	Edelweiss Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	59.8700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
899	47	150481	Franklin India Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	14.7531	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
900	2	118968	HDFC Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	546.2400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
901	5	120377	ICICI Prudential Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	85.8100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
902	48	147789	ITI Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	15.4390	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
903	49	144335	Kotak Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	22.4530	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
904	64	149261	LIC MF Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	14.2707	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
905	4	139872	Motilal Oswal Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	21.7417	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
906	53	148658	PGIM India Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	15.9000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
907	1	152468	Parag Parikh Dynamic Asset Allocation Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	11.6341	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
908	61	151713	quant Dynamic Asset Allocation Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	16.4961	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
909	6	149134	SBI Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	16.0021	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
910	55	146010	Tata Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	22.2678	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
911	65	154185	The Wealth Company Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	9.5121	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
912	66	153376	UNIFI DYNAMIC ASSET ALLOCATION FUND	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	11.3944	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
913	57	142038	Union Balanced Advantage Fund	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	21.6700	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
914	67	120784	UTI - Unit Linked Insurance Plan	Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage	Direct	Growth	\N	45.9136	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
915	50	132995	Aditya Birla Sun Life Equity Savings Fund	Hybrid Scheme - Equity Savings	Direct	Growth	\N	25.7800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
916	60	153758	Bajaj Finserv Equity Savings Fund	Hybrid Scheme - Equity Savings	Direct	Growth	\N	10.4870	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
917	51	118477	BANDHAN EQUITY SAVINGS FUND	Hybrid Scheme - Equity Savings	Direct	Growth	\N	36.4110	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
918	52	136567	DSP Equity Savings Fund	Hybrid Scheme - Equity Savings	Direct	Growth	\N	24.9460	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
919	63	140347	Edelweiss Equity Savings Fund	Hybrid Scheme - Equity Savings	Direct	Growth	\N	30.2497	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
920	47	144466	Franklin India Equity Savings Fund	Hybrid Scheme - Equity Savings	Direct	Growth	\N	18.7537	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
921	2	119128	HDFC Equity Savings Fund	Hybrid Scheme - Equity Savings	Direct	Growth	\N	75.8750	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
922	49	131373	Kotak Equity Savings Fund	Hybrid Scheme - Equity Savings	Direct	Growth	\N	29.9371	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
923	64	151952	LIC MF Equity Savings Fund	Hybrid Scheme - Equity Savings	Direct	Growth	\N	31.9798	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
924	3	147697	Nippon India Equity Savings Fund (Existing number of Segregated Portfolios - 2)	Hybrid Scheme - Equity Savings	Direct	Growth	\N	0.6828	2025-03-21	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
925	3	134594	Nippon India Equity Savings Fund (Existing number of Segregated Portfolios - 2)	Hybrid Scheme - Equity Savings	Direct	Growth	\N	17.9933	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
926	53	138376	PGIM India Equity Savings Fund	Hybrid Scheme - Equity Savings	Direct	Growth	\N	57.7514	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
927	61	153705	quant Equity Savings Fund	Hybrid Scheme - Equity Savings	Direct	Growth	\N	10.9125	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
928	6	134643	SBI EQUITY SAVINGS FUND	Hybrid Scheme - Equity Savings	Direct	Growth	\N	27.2717	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
929	54	149679	Sundaram Equity Savings Fund (Formerly Known as Principal Equity Savings Fund)	Hybrid Scheme - Equity Savings	Direct	Growth	\N	82.4913	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
930	55	119960	Tata Equity Savings Fund	Hybrid Scheme - Equity Savings	Direct	Growth	\N	63.7493	2026-02-20	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
931	57	144312	Union Equity Savings Fund	Hybrid Scheme - Equity Savings	Direct	Growth	\N	17.9400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
932	50	151307	Aditya Birla Sun Life Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	17.0045	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
933	60	152639	Bajaj Finserv Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	12.0106	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
934	51	152324	BANDHAN MULTI ASSET ALLOCATION FUND	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	14.0850	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
935	58	152396	Bank of India Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	12.4046	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
936	69	150865	Baroda BNP Paribas Multi Asset Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	16.1482	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
937	62	154232	Capitalmind Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	9.5449	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
938	63	151792	Edelweiss Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	12.7239	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
939	47	153731	Franklin India Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	10.5555	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
940	49	152064	Kotak Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	15.5080	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
941	64	153246	LIC MF Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	11.7588	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
942	3	148457	Nippon India Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	25.7137	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
943	53	153987	PGIM India Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	10.1200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
944	61	120821	Quant Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	175.9491	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
945	59	152474	Quantum Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	11.8900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
946	6	119843	SBI MULTI ASSET ALLOCATION FUND	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	71.3942	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
947	54	152314	Sundaram Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	13.0237	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
948	55	148053	Tata Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	26.6783	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
949	65	153999	The Wealth Company Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	10.4051	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
950	57	152787	Union Multi Asset Allocation Fund	Hybrid Scheme - Multi Asset Allocation	Direct	Growth	\N	11.9100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
951	50	120517	Aditya Birla Sun Life Aggressive Hybrid Fund	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	1673.7800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.270252+05:30	2026-11-01 14:25:58.665425+05:30
957	2	119062	HDFC Aggressive Hybrid Fund	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	119.6240	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
958	79	151122	HSBC Aggressive Hybrid Fund	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	65.6710	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
960	75	143537	Invesco India Aggressive Hybrid Fund	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	23.6359	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
961	80	120484	JM Aggressive Hybrid Fund	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	134.1547	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
962	68	147446	Mahindra Manulife Aggressive Hybrid Fund	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	28.5898	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
963	81	134813	Mirae Asset Aggressive Hybrid Fund	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	38.3440	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
964	3	118794	Nippon India Aggressive Hybrid Fund (Existing Number of Segregated Portfolios - 2)	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	115.7963	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
965	3	147689	Nippon India Aggressive Hybrid Fund (Existing Number of Segregated Portfolios - 2)	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	0.1261	2025-03-21	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
966	6	119609	SBI AGGRESSIVE HYBRID FUND	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	339.2170	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
967	71	125711	Shriram Aggressive Hybrid Fund	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	35.8040	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
968	76	154392	WhiteOak Capital Aggressive Hybrid Fund	Hybrid Schemes - Aggressive Hybrid Fund	Direct	Growth	\N	10.1120	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
969	46	130773	Axis Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	22.0898	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
970	78	154320	Groww Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	10.3120	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
971	86	154257	Helios Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	10.3600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
972	79	151138	HSBC Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	22.0761	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
973	5	120364	ICICI Prudential Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	39.9960	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
974	75	120401	Invesco India Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	37.6341	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
975	87	154076	JioBlackRock Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	10.6095	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
976	80	120482	JM Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	37.7102	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
977	68	148468	Mahindra Manulife Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	13.8973	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
978	81	148401	Mirae Asset Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	14.7110	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
979	82	150367	NJ Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	13.2513	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
980	83	153090	Samco Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	11.0400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
981	6	119574	SBI Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	39.0818	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
982	65	153891	The Wealth Company Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	10.6751	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
983	67	120795	UTI - Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	40.5384	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
984	76	152849	WhiteOak Capital Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	11.6240	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
985	88	154619	Zerodha Arbitrage Fund	Hybrid Schemes - Arbitrage Fund	Direct	Growth	\N	10.1198	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
986	46	141642	Axis Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	23.6900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
987	69	145396	Baroda BNP Paribas Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	27.2769	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
988	77	152688	Canara Robeco Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	10.1900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
989	86	152509	Helios Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	11.7100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
990	79	151129	HSBC Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	50.4058	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
991	75	120333	Invesco India Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	62.6800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
992	87	154701	JioBlackRock Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	10.1076	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
993	68	149406	Mahindra Manulife Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	15.6886	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
994	81	150470	Mirae Asset Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	15.2030	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
995	3	118736	Nippon India Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	203.4025	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
996	82	149264	NJ Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	14.1300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
997	83	152188	Samco Dynamic Asset Allocation Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	10.4100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
998	71	147406	Shriram Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	18.3188	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
999	54	149717	Sundaram Dynamic Asset Allocation Fund (Formerly Known as Sundaram Balanced Advantage Fund)	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	40.3287	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1000	67	151885	UTI Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	12.8010	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1001	76	151267	WhiteOak Capital Balanced Advantage Fund	Hybrid Schemes - Balanced Advantage Fund/ Dynamic Asset Allocation	Direct	Growth	\N	15.2110	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1002	84	152076	360 ONE Balanced Hybrid Fund	Hybrid Schemes - Balanced Hybrid Fund	Direct	Growth	\N	13.3745	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1003	6	154618	SBI Balanced Hybrid Fund	Hybrid Schemes - Balanced Hybrid Fund	Direct	Growth	\N	9.8177	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1004	76	152132	WhiteOak Capital Balanced Hybrid Fund	Hybrid Schemes - Balanced Hybrid Fund	Direct	Growth	\N	13.5860	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1005	50	120705	Aditya Birla Sun Life Conservative Hybrid Fund	Hybrid Schemes - Conservative Hybrid Fund	Direct	Growth	\N	78.0392	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1006	46	120480	Axis Conservative Hybrid Fund	Hybrid Schemes - Conservative Hybrid Fund	Direct	Growth	\N	35.5887	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1007	58	119393	BANK OF INDIA CONSERVATIVE HYBRID FUND	Hybrid Schemes - Conservative Hybrid Fund	Direct	Growth	\N	37.6326	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1008	69	150206	BARODA BNP PARIBAS CONSERVATIVE HYBRID FUND	Hybrid Schemes - Conservative Hybrid Fund	Direct	Growth	\N	56.9493	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1009	77	118309	Canara Robeco Conservative Hybrid Fund	Hybrid Schemes - Conservative Hybrid Fund	Direct	Growth	\N	113.7607	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1010	52	118994	DSP Conservative Hybrid Fund	Hybrid Schemes - Conservative Hybrid Fund	Direct	Growth	\N	68.3424	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1011	2	119118	HDFC Conservative Hybrid Fund	Hybrid Schemes - Conservative Hybrid Fund	Direct	Growth	\N	88.4516	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1012	79	120073	HSBC Conservative Hybrid Fund	Hybrid Schemes - Conservative Hybrid Fund	Direct	Growth	\N	70.2164	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1013	5	120616	ICICI Prudential Conservative Hybrid Fund	Hybrid Schemes - Conservative Hybrid Fund	Direct	Growth	\N	86.3847	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1014	49	120154	Kotak Conservative Hybrid Fund	Hybrid Schemes - Conservative Hybrid Fund	Direct	Growth	\N	68.7382	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1015	67	120779	UTI Conservative Hybrid Fund	Hybrid Schemes - Conservative Hybrid Fund	Direct	Growth	\N	75.6663	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1016	46	135120	Axis Equity Savings Fund	Hybrid Schemes - Equity Savings Fund	Direct	Growth	\N	26.3500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1017	69	147496	Baroda BNP Paribas Equity Savings Fund	Hybrid Schemes - Equity Savings Fund	Direct	Growth	\N	18.4833	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1018	79	151060	HSBC Equity Savings Fund	Hybrid Schemes - Equity Savings Fund	Direct	Growth	\N	40.7582	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1019	75	146457	Invesco India Equity Savings Fund	Hybrid Schemes - Equity Savings Fund	Direct	Growth	\N	18.7714	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1020	68	140444	Mahindra Manulife Equity Savings Fund	Hybrid Schemes - Equity Savings Fund	Direct	Growth	\N	25.4016	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1021	81	145693	Mirae Asset Equity Savings Fund	Hybrid Schemes - Equity Savings Fund	Direct	Growth	\N	22.8390	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1022	67	144490	UTI - Equity Savings Fund	Hybrid Schemes - Equity Savings Fund	Direct	Growth	\N	20.0774	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1023	76	153355	WhiteOak Capital Equity Savings Fund	Hybrid Schemes - Equity Savings Fund	Direct	Growth	\N	11.7060	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1024	84	153774	360 ONE Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	11.7988	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1025	85	154438	AlphaGrep Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	10.1286	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1026	46	120524	Axis Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	50.7953	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1027	77	153465	Canara Robeco Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	11.0000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1028	52	152056	DSP Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	16.0169	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1029	78	153821	Groww Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	10.0058	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1030	2	119131	HDFC Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	81.6320	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1031	79	152380	HSBC Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	13.7632	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1032	5	120334	ICICI Prudential Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	852.6109	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1033	75	153047	Invesco India Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	12.2500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1034	48	154498	ITI Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	9.5729	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1035	80	154423	JM Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	9.7467	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1036	68	152443	Mahindra Manulife Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	13.9220	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1037	81	152344	Mirae Asset Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	13.6660	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1038	83	153092	Samco Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	11.9900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1039	71	152051	Shriram Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	13.2902	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1040	67	120760	UTI Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	84.2408	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1041	76	151745	WhiteOak Capital Multi Asset Allocation Fund	Hybrid Schemes - Multi Asset Allocation Fund	Direct	Growth	\N	16.2810	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1042	3	124679	Reliance Interval Fund - II - Series 1	Income	Direct	Growth	\N	12.8420	2016-10-17	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1043	3	124749	Reliance Interval Fund - II - Series 2	Income	Direct	Growth	\N	12.9862	2016-10-27	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1044	3	124753	Reliance Interval Fund - II - Series 3	Income	Direct	Growth	\N	12.8033	2016-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1045	3	124876	Reliance Interval Fund - II - Series 4	Income	Direct	Growth	\N	13.6322	2017-11-10	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1046	3	121701	Reliance Yearly Interval Fund - Series 5	Income	Direct	Growth	\N	13.8817	2017-04-07	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1047	3	122653	Reliance Yearly Interval Fund - Series 8	Income	Direct	Growth	\N	13.7847	2017-06-28	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1048	3	122726	Reliance Yearly Interval Fund - Series 9	Income	Direct	Growth	\N	13.7640	2017-07-14	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1049	51	118387	Bandhan 10 year Constant Maturity Gilt Fund	Income/Debt Oriented Schemes - 10-year Constant Maturity Gilt Fund	Direct	Growth	\N	48.3182	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1050	52	131301	DSP 10 year Constant Maturity Gilt Fund	Income/Debt Oriented Schemes - 10-year Constant Maturity Gilt Fund	Direct	Growth	\N	22.5691	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1051	5	131061	ICICI Prudential 10 year Constant Maturity Gilt Fund	Income/Debt Oriented Schemes - 10-year Constant Maturity Gilt Fund	Direct	Growth	\N	26.0833	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.307289+05:30	2026-11-01 14:25:58.704923+05:30
1061	79	151107	HSBC Banking and PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	27.1403	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1062	5	120256	ICICI Prudential Banking and PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	36.3330	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1063	75	120444	Invesco India Banking and PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	2568.4635	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1064	64	120338	LIC MF Banking & PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	40.0195	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1065	81	148419	Mirae Asset Banking and PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	13.9857	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1066	3	134547	Nippon India Banking and PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	22.8423	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1067	6	125503	SBI BANKING & PSU DEBT FUND	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	3539.9055	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1068	54	134363	Sundaram Banking and PSU Debt Fund (Formerly Known as Sundaram Banking and PSU Fund)	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	11.7065	2017-03-17	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1069	54	119625	Sundaram Banking and PSU Debt Fund (Formerly Known as Sundaram Banking and PSU Fund)	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	46.4113	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1070	67	126940	UTI Banking & PSU Debt Fund	Income/Debt Oriented Schemes - Banking and PSU Debt Fund	Direct	Growth	\N	24.1464	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1071	46	141588	AXIS Corporate Bond Fund	Income/Debt Oriented Schemes - Corporate Bond Fund	Direct	Growth	\N	19.3295	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1072	69	150237	BARODA BNP PARIBAS CORPORATE BOND FUND	Income/Debt Oriented Schemes - Corporate Bond Fund	Direct	Growth	\N	31.3744	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1073	77	126685	Canara Robeco Corporate Bond Fund	Income/Debt Oriented Schemes - Corporate Bond Fund	Direct	Growth	\N	24.6116	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1074	47	118569	Franklin India Corporate Bond Fund	Income/Debt Oriented Schemes - Corporate Bond Fund	Direct	Growth	\N	116.3738	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1075	79	150996	HSBC Corporate Bond Fund	Income/Debt Oriented Schemes - Corporate Bond Fund	Direct	Growth	\N	83.0575	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1076	75	120497	Invesco India Corporate Bond Fund	Income/Debt Oriented Schemes - Corporate Bond Fund	Direct	Growth	\N	3598.8401	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1077	49	133791	Kotak Corporate Bond Fund	Income/Debt Oriented Schemes - Corporate Bond Fund	Direct	Growth	\N	4190.3907	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1078	81	148755	Mirae Asset Corporate Bond Fund	Income/Debt Oriented Schemes - Corporate Bond Fund	Direct	Growth	\N	13.8082	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1079	67	144339	UTI - Corporate Bond Fund	Income/Debt Oriented Schemes - Corporate Bond Fund	Direct	Growth	\N	17.8486	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1080	46	130314	Axis Credit Risk Fund	Income/Debt Oriented Schemes - Credit Risk Fund	Direct	Growth	\N	26.4682	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1081	2	128051	HDFC Credit Risk Fund	Income/Debt Oriented Schemes - Credit Risk Fund	Direct	Growth	\N	28.3445	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1082	79	151045	HSBC Credit Risk Fund	Income/Debt Oriented Schemes - Credit Risk Fund	Direct	Growth	\N	37.8017	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1083	75	130722	Invesco India Credit Risk Fund	Income/Debt Oriented Schemes - Credit Risk Fund	Direct	Growth	\N	2348.0489	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1084	67	120764	UTI - Credit Risk Fund.	Income/Debt Oriented Schemes - Credit Risk Fund	Direct	Growth	\N	20.8798	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1085	84	122715	360 ONE Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	25.3050	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1086	50	119505	Aditya Birla Sun Life Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	52.8441	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1087	46	120451	Axis Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	34.6576	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1088	51	118416	BANDHAN Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	40.3600	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1089	69	150180	Baroda BNP Paribas Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	52.1955	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1090	77	118284	Canara Robeco Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	32.7534	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1091	52	119239	DSP Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	3646.3091	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1092	78	145589	Groww Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	1578.4424	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1093	2	119075	HDFC Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	102.7088	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1094	79	151087	HSBC Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	33.1657	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1095	5	120603	ICICI Prudential Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	42.1768	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1096	48	149029	ITI Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	13.3155	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1097	80	120435	JM Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	46.3320	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1098	49	119755	Kotak Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	43.3895	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1099	68	144403	Mahindra Manulife Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	16.2547	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1100	81	140769	Mirae Asset Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	18.5266	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1101	3	118747	Nippon India Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	41.9793	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1102	53	120084	PGIM India Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	3095.4308	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1103	6	119671	SBI DYNAMIC TERM FUND	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	41.5390	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1104	57	119311	Union Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	24.4753	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1105	67	120762	UTI Dynamic Term Fund	Income/Debt Oriented Schemes - Dynamic Term Fund	Direct	Growth	\N	35.4035	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1106	50	122646	Aditya Birla Sun Life Floating Interest Rates Fund	Income/Debt Oriented Schemes - Floating Interest Rates Fund	Direct	Growth	\N	386.5183	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1107	46	149049	Axis Floating Interest Rates Fund	Income/Debt Oriented Schemes - Floating Interest Rates Fund	Direct	Growth	\N	1424.9356	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1108	51	148711	BANDHAN FLOATING INTEREST RATES FUND	Income/Debt Oriented Schemes - Floating Interest Rates Fund	Direct	Growth	\N	14.2678	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1109	52	148771	DSP Floating Interest Rates Fund	Income/Debt Oriented Schemes - Floating Interest Rates Fund	Direct	Growth	\N	14.2545	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1110	47	118508	Franklin India Floating Interest Rates Fund	Income/Debt Oriented Schemes - Floating Interest Rates Fund	Direct	Growth	\N	48.2826	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1111	2	118961	HDFC Floating Interest Rates Fund	Income/Debt Oriented Schemes - Floating Interest Rates Fund	Direct	Growth	\N	54.8993	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1112	5	120425	ICICI Prudential Floating Interest Rates Fund	Income/Debt Oriented Schemes - Floating Interest Rates Fund	Direct	Growth	\N	501.2995	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1113	49	147269	Kotak Floating Interest Rates Fund	Income/Debt Oriented Schemes - Floating Interest Rates Fund	Direct	Growth	\N	1667.5497	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1114	3	118656	Nippon India Floating Interest Rates Fund	Income/Debt Oriented Schemes - Floating Interest Rates Fund	Direct	Growth	\N	50.9083	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1115	6	148550	SBI Floating Interest Rates Fund	Income/Debt Oriented Schemes - Floating Interest Rates Fund	Direct	Growth	\N	14.5154	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1116	55	149007	Tata Floating Interest Rates Fund	Income/Debt Oriented Schemes - Floating Interest Rates Fund	Direct	Growth	\N	13.9940	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1117	67	145295	UTI Floating Interest Rates Fund	Income/Debt Oriented Schemes - Floating Interest Rates Fund	Direct	Growth	\N	1689.2856	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1118	50	119605	Aditya Birla Sun Life Gilt Fund	Income/Debt Oriented Schemes - Gilt Fund	Direct	Growth	\N	87.3947	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1119	46	120447	Axis Gilt Fund	Income/Debt Oriented Schemes - Gilt Fund	Direct	Growth	\N	28.2449	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1120	69	119341	BARODA BNP PARIBAS GILT FUND	Income/Debt Oriented Schemes - Gilt Fund	Direct	Growth	\N	47.9762	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1121	77	118299	Canara Robeco Gilt Fund	Income/Debt Oriented Schemes - Gilt Fund	Direct	Growth	\N	82.6325	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1122	63	140298	Edelweiss Gilt Fund	Income/Debt Oriented Schemes - Gilt Fund	Direct	Growth	\N	26.2898	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1123	47	118498	Franklin India Gilt Fund	Income/Debt Oriented Schemes - Gilt Fund	Direct	Growth	\N	67.3443	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1124	78	153477	Groww Gilt Fund	Income/Debt Oriented Schemes - Gilt Fund	Direct	Growth	\N	10.0174	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1125	79	151014	HSBC Gilt Fund	Income/Debt Oriented Schemes - Gilt Fund	Direct	Growth	\N	76.8410	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1126	75	120520	Invesco India Gilt Fund	Income/Debt Oriented Schemes - Gilt Fund	Direct	Growth	\N	3173.2470	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1127	64	120282	LIC MF Gilt Fund	Income/Debt Oriented Schemes - Gilt Fund	Direct	Growth	\N	66.4717	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1128	55	119953	Tata Gilt Fund	Income/Debt Oriented Schemes - Gilt Fund	Direct	Growth	\N	88.8835	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1129	67	120792	UTI - Gilt Fund	Income/Debt Oriented Schemes - Gilt Fund	Direct	Growth	\N	67.3244	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1130	84	125345	360 ONE Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	2189.8015	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1131	73	154051	Abakkus Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	105.2480	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1132	50	119568	Aditya Birla Sun Life Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	462.5680	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1133	90	154589	ASK Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1010.5206	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1134	46	120389	Axis Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	3185.9605	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1135	69	119415	BARODA BNP PARIBAS LIQUID FUND	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	3298.5815	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1136	77	118305	Canara Robeco Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	3430.3118	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1137	77	139235	Canara Robeco Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	IDCW	\N	1872.2087	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1138	91	154782	Carnelian Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1003.0242	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1139	52	119125	DSP Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	4094.8615	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1140	78	119135	Groww Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	2775.8480	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1141	75	120537	Invesco India Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	3928.9265	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1142	75	139390	Invesco India Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1000.0000	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1143	75	139389	Invesco India Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1862.2337	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1144	75	139388	Invesco India Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1000.0000	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1145	75	139387	Invesco India Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1861.8124	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1146	87	153651	JioBlackRock Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1085.7689	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1147	80	120406	JM Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	78.0786	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1148	80	148414	JM Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	41.4437	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1149	80	148413	JM Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	41.4437	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1150	49	119766	Kotak Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	5782.6978	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1151	68	139538	Mahindra Manulife Liquid Fund	Income/Debt Oriented Schemes - Liquid Fund	Direct	Growth	\N	1865.0542	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.344733+05:30	2026-11-01 14:25:58.755407+05:30
1170	67	151523	UTI Long Term Fund	Income/Debt Oriented Schemes - Long Term Fund	Direct	Growth	\N	12.0649	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1171	50	119539	Aditya Birla Sun Life Medium Term Fund	Income/Debt Oriented Schemes - Medium Term Fund	Direct	Growth	\N	47.8974	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1172	46	120475	Axis Medium Term Fund	Income/Debt Oriented Schemes - Medium Term Fund	Direct	Growth	\N	33.2683	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1173	51	118401	Bandhan Medium Term Fund	Income/Debt Oriented Schemes - Medium Term Fund	Direct	Growth	\N	53.4153	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1174	52	118924	DSP Medium Term Fund	Income/Debt Oriented Schemes - Medium Term Fund	Direct	Growth	\N	91.4456	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1175	2	119081	HDFC Medium Term Fund	Income/Debt Oriented Schemes - Medium Term Fund	Direct	Growth	\N	65.9177	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1176	79	151146	HSBC Medium Term Fund	Income/Debt Oriented Schemes - Medium Term Fund	Direct	Growth	\N	23.7823	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1177	5	120670	ICICI Prudential Medium Term Fund	Income/Debt Oriented Schemes - Medium Term Fund	Direct	Growth	\N	53.5675	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1178	75	149011	Invesco India Medium Term Fund	Income/Debt Oriented Schemes - Medium Term Fund	Direct	Growth	\N	1350.6147	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1179	3	130050	Nippon India Medium Term Fund (Existing Number of Segregated Portfolios - 1)	Income/Debt Oriented Schemes - Medium Term Fund	Direct	Growth	\N	18.3251	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1180	3	148080	Nippon India Medium Term Fund (Existing Number of Segregated Portfolios - 1)	Income/Debt Oriented Schemes - Medium Term Fund	Direct	Growth	\N	0.1886	2022-01-27	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1181	6	119824	SBI MEDIUM TERM FUND	Income/Debt Oriented Schemes - Medium Term Fund	Direct	Growth	\N	59.4148	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1182	54	119675	Sundaram Medium Term Fund (Formerly Known as Sundaram Medium Duration Fund)	Income/Debt Oriented Schemes - Medium Term Fund	Direct	Growth	\N	80.1510	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1183	67	134503	UTI Medium Term Fund	Income/Debt Oriented Schemes - Medium Term Fund	Direct	Growth	\N	20.6018	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1184	50	119657	Aditya Birla Sun Life Medium to Long Term Fund	Income/Debt Oriented Schemes - Medium to Long Term Fund	Direct	Growth	\N	138.7526	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1185	51	118394	Bandhan Medium to Long Term Fund	Income/Debt Oriented Schemes - Medium to Long Term Fund	Direct	Growth	\N	75.0196	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1186	77	118282	Canara Robeco Medium To Long Term Fund	Income/Debt Oriented Schemes - Medium to Long Term Fund	Direct	Growth	\N	64.0838	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1187	47	152851	Franklin India Medium to Long Term Fund	Income/Debt Oriented Schemes - Medium to Long Term Fund	Direct	Growth	\N	11.2042	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1188	2	119069	HDFC Medium to Long Term Fund	Income/Debt Oriented Schemes - Medium to Long Term Fund	Direct	Growth	\N	66.6096	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1189	79	120059	HSBC Medium to Long Term Fund	Income/Debt Oriented Schemes - Medium to Long Term Fund	Direct	Growth	\N	48.6073	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1190	5	120619	ICICI Prudential Medium to Long Term Fund	Income/Debt Oriented Schemes - Medium to Long Term Fund	Direct	Growth	\N	44.3131	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1191	80	120430	JM Medium to Long Term Fund	Income/Debt Oriented Schemes - Medium to Long Term Fund	Direct	Growth	\N	71.3522	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1192	49	119735	Kotak Medium to Long Term Fund	Income/Debt Oriented Schemes - Medium to Long Term Fund	Direct	Growth	\N	89.7760	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1193	64	120279	LIC MF Medium to Long Term Fund	Income/Debt Oriented Schemes - Medium to Long Term Fund	Direct	Growth	\N	81.7633	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1194	3	118687	Nippon India Medium to Long Term Fund	Income/Debt Oriented Schemes - Medium to Long Term Fund	Direct	Growth	\N	104.0370	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1195	6	119714	SBI MEDIUM TO LONG TERM FUND	Income/Debt Oriented Schemes - Medium to Long Term Fund	Direct	Growth	\N	79.6391	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1196	67	120689	UTI Medium to Long Term Fund	Income/Debt Oriented Schemes - Medium to Long Term Fund	Direct	Growth	\N	82.7108	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1197	50	119511	Aditya Birla Sun Life Money Market Fund	Income/Debt Oriented Schemes - Money Market Fund	Direct	Growth	\N	407.8707	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1198	46	147567	Axis Money Market Fund	Income/Debt Oriented Schemes - Money Market Fund	Direct	Growth	\N	1572.5346	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1199	60	151889	Bajaj Finserv Money Market Fund	Income/Debt Oriented Schemes - Money Market Fund	Direct	Growth	\N	1262.5647	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1200	69	147377	Baroda BNP Paribas Money Market Fund	Income/Debt Oriented Schemes - Money Market Fund	Direct	Growth	\N	1521.5857	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1201	52	119106	DSP Money Market Fund	Income/Debt Oriented Schemes - Money Market Fund	Direct	Growth	\N	58.9799	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1202	78	153982	Groww Money Market Fund	Income/Debt Oriented Schemes - Money Market Fund	Direct	Growth	\N	10.5531	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1203	79	151054	HSBC Money Market Fund	Income/Debt Oriented Schemes - Money Market Fund	Direct	Growth	\N	30.0964	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1204	75	120507	Invesco India Money Market Fund	Income/Debt Oriented Schemes - Money Market Fund	Direct	Growth	\N	3424.3489	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1205	87	153649	JioBlackRock Money Market Fund	Income/Debt Oriented Schemes - Money Market Fund	Direct	Growth	\N	1082.5385	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1206	49	119746	Kotak Money Market Fund	Income/Debt Oriented Schemes - Money Market Fund	Direct	Growth	\N	4932.0265	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1207	81	149112	Mirae Asset Money Market Fund	Income/Debt Oriented Schemes - Money Market Fund	Direct	Growth	\N	1388.9411	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1208	6	119821	SBI Money Market Fund	Income/Debt Oriented Schemes - Money Market Fund	Direct	Growth	\N	48.3119	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1209	71	154144	Shriram Money Market Fund	Income/Debt Oriented Schemes - Money Market Fund	Direct	Growth	\N	1048.2293	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1210	84	153703	360 ONE Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1071.2175	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1211	46	146675	Axis Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1469.5117	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1212	69	147196	Baroda BNP Paribas Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1458.1825	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1213	77	147531	Canara Robeco Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1433.4230	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1214	89	154413	Choice Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	101.7181	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1215	78	147450	Groww Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1429.3053	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1216	86	152152	Helios Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1189.7525	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1217	79	147287	HSBC Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1452.5204	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1218	75	147883	Invesco India Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1402.6043	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1219	87	153650	JioBlackRock Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1071.8975	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1220	80	147837	JM Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1405.5653	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1221	80	149828	JM Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	IDCW	\N	1411.1677	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1222	80	149827	JM Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	IDCW	\N	1073.9936	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1223	80	149829	JM Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1405.5880	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1224	80	149826	JM Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1073.9936	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1225	92	154736	LAKSHYA OVERNIGHT FUND	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1006.2302	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1226	81	147736	Mirae Asset Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1423.5244	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1227	93	154706	Monarch Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1007.7497	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1228	82	150369	NJ Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1284.4297	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1229	83	150631	Samco Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1265.7966	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1230	71	154394	Shriram Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	1281.7526	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1231	88	153436	Zerodha Overnight Fund	Income/Debt Oriented Schemes - Overnight Fund	Direct	Growth	\N	10.8569	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1232	50	154805	Aditya Birla Sun Life Financial Services Sectoral Debt Fund	Income/Debt Oriented Schemes - Sectoral Fund	Direct	Growth	\N	10.0187	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1233	52	154654	DSP Financial Services Sectoral Debt Fund	Income/Debt Oriented Schemes - Sectoral Fund	Direct	Growth	\N	10.0605	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1234	46	120510	Axis Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	36.2658	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1235	51	118407	Bandhan Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	65.9628	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1236	58	119382	BANK OF INDIA SHORT TERM FUND	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	31.0242	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1237	69	119400	Baroda BNP Paribas Short Term Fund (the scheme has 2 segregated portfolios)	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	33.9759	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1238	77	118320	Canara Robeco Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	29.5844	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1239	47	154541	Franklin India Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	10.0605	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1240	78	123704	Groww Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	2566.8143	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1241	2	119016	HDFC Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	35.3019	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1242	75	120560	Invesco India Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	4187.4052	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1243	87	154079	JioBlackRock Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	1038.8858	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1244	80	150545	JM Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	13.1369	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1245	49	119739	Kotak Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	61.2595	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1246	64	145954	LIC MF Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	16.6426	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1247	68	148729	Mahindra Manulife Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	14.2471	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1248	81	142641	Mirae Asset Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	17.7459	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1249	3	118796	Nippon India Short Term Fund	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	61.4398	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1250	6	119816	SBI SHORT TERM FUND	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	36.3904	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1251	54	149587	Sundaram Short Term Fund (Formerly Known as Sundaram Short Duration Fund)	Income/Debt Oriented Schemes - Short Term Fund	Direct	Growth	\N	51.2896	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.3905+05:30	2026-11-01 14:25:58.800459+05:30
1274	57	153242	Union Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	11.0595	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1275	67	120746	UTI Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	4946.8208	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1276	76	147311	WhiteOak Capital Ultra Short Term Fund	Income/Debt Oriented Schemes - Ultra Short Term Fund	Direct	Growth	\N	1527.5946	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1277	50	119523	Aditya Birla Sun Life Ultra short to short term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	786.5687	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1278	46	120513	Axis Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	3518.2063	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1279	60	154204	Bajaj Finserv Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	1040.9363	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1280	51	118371	BANDHAN ULTRA SHORT TO SHORT TERM FUND	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	42.7314	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1281	69	150169	BARODA BNP PARIBAS ULTRA SHORT TO SHORT TERM FUND	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	47.5952	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1282	77	118291	Canara Robeco Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	46.8910	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1283	52	133925	DSP Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	22.0875	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1284	63	153416	Edelweiss Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	1109.8835	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1285	47	153368	Franklin India Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	11.2059	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1286	2	118942	HDFC Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	67.7638	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1287	79	151117	HSBC Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	32.7904	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1288	5	120398	ICICI Prudential Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	597.4345	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1289	75	120570	Invesco India Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	4256.0329	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1290	87	154081	JioBlackRock Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	1045.1046	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1291	80	143612	JM Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	41.2130	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1292	49	133810	Kotak Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	3948.3160	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1293	64	120315	LIC MF Ultra Short to Short Term fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	46.5180	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1294	68	140613	Mahindra Manulife Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	1900.9415	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1295	81	118840	Mirae Asset Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	2665.8520	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1296	3	118709	Nippon India Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	4307.6707	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1297	6	119812	SBI Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	3926.5824	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1298	54	149526	Sundaram Ultra Short to Short Term Fund (Formerly Known as Sundaram Low Duration Fund)	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	4010.9306	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1299	55	119863	Tata Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	4379.4259	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1300	57	153654	Union Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	10.7178	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1301	67	120735	UTI Ultra Short to Short Term Fund	Income/Debt Oriented Schemes - Ultra Short to Short Term Fund	Direct	Growth	\N	3899.9623	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1302	46	151435	Axis Crisil IBX 50:50 Gilt Plus SDL September 2027 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	12.9917	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1303	46	149873	Axis CRISIL IBX SDL May 2027 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	13.3022	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1304	46	153051	Axis CRISIL-IBX AAA Bond Financial Services - Sep 2027 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	11.3810	2026-09-11	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1305	46	152887	Axis CRISIL-IBX AAA Bond NBFC - Jun 2027 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	11.6364	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1306	46	153172	Axis CRISIL-IBX AAA Bond NBFC-HFC - Jun 2027 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	11.3280	2026-09-11	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1307	46	153879	Axis CRISIL-IBX Financial Services 3-6 Months Debt Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	10.7224	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1308	46	150854	Axis Nifty SDL September 2026 Debt Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	13.0684	2026-09-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1309	69	151574	Baroda BNP Paribas NIFTY SDL December 2028 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	12.8920	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1310	79	149966	HSBC CRISIL IBX 50:50 Gilt Plus SDL Apr 2028 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	13.3782	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1311	79	151479	HSBC CRISIL IBX Gilt June 2027 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	12.8372	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1312	75	151593	Invesco India Nifty G-sec Jul 2027 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	1283.4315	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1313	75	151597	Invesco India Nifty G-sec Sep 2032 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	1274.0237	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1314	87	153791	JioBlackRock Nifty 8-13 yr G-Sec Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	10.1836	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1315	81	150792	Mirae Asset CRISIL IBX Gilt Index - April 2033 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	13.2378	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1316	81	153634	Mirae Asset CRISIL-IBX Financial Services 9-12 Months Debt Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	10.8204	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1317	81	150358	Mirae Asset Nifty SDL Jun 2027 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	13.3172	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1318	81	151691	Mirae Asset Nifty SDL June 2028 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	12.8726	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1319	6	154467	SBI Crisil - IBX SDL Index - June 2034 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	9.8483	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1320	55	154747	Tata CRISIL-IBX Financial Services 3-6 Months Debt Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	10.0425	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1321	67	151185	UTI CRISIL SDL Maturity April 2033 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	12.8804	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1322	67	151239	UTI CRISIL SDL Maturity June 2027 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	13.0591	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1323	67	151487	UTI NIFTY SDL Plus AAA PSU Bond Apr 2028- 75:25 Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	12.9724	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1324	88	154109	Zerodha Nifty Short Duration G-Sec Index Fund	Index Funds - Debt Funds	Direct	Growth	\N	1025.1961	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1325	84	151165	360 ONE ELSS Tax Saver Nifty 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	13.1149	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1326	50	153736	Aditya Birla Sun Life BSE 500 Momentum 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.3466	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1327	50	153740	Aditya Birla Sun Life BSE 500 Quality 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.0796	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1328	50	153081	Aditya Birla Sun Life BSE India Infrastructure Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	8.5105	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1329	50	154771	Aditya Birla Sun Life BSE Total Market Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.0799	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1330	50	148962	Aditya Birla Sun Life Nifty 50 Equal Weight index Fund	Index Funds - Equity Funds	Direct	Growth	\N	18.1240	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1331	50	152798	Aditya Birla Sun Life Nifty India Defence Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	12.4587	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1332	50	148807	Aditya Birla Sun Life Nifty Midcap 150 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	23.8216	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1333	50	149838	Aditya Birla Sun Life Nifty Next 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	16.8789	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1334	50	148815	Aditya Birla Sun Life Nifty Smallcap 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	22.8173	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1335	46	154171	Axis BSE India Sector Leaders Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.1535	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1336	46	152422	Axis BSE Sensex Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.4917	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1337	46	149373	Axis Nifty 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	14.0342	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1338	46	152731	Axis Nifty 500 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.6329	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1339	46	152629	Axis Nifty Bank Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	11.3123	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1340	46	154348	Axis Nifty Capital Markets Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.1832	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1341	46	154594	Axis Nifty Energy Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.1970	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1342	46	154326	Axis Nifty India Defence Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.6469	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1343	46	151785	Axis Nifty IT Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	11.4960	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1344	46	149936	Axis Nifty Midcap 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	20.1025	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1345	46	149466	Axis Nifty Next 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	16.8341	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1346	46	149894	Axis Nifty Smallcap 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	19.8442	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1347	46	154460	Axis Nifty50 Equal Weight Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.5794	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1348	46	154738	Axis Nifty500 Low Volatility 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.0105	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1349	46	153244	Axis Nifty500 Momentum 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.6562	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1350	46	153829	Axis Nifty500 Quality 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.3774	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1351	46	152949	Axis Nifty500 Value 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.5115	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.432103+05:30	2026-11-01 14:25:58.851115+05:30
1367	79	151157	HSBC NIFTY 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	27.3232	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1368	79	151160	HSBC NIFTY NEXT 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	29.7476	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1369	75	154340	Invesco India BSE Sensex Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.7615	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1370	75	154343	Invesco India Nifty Bank Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.1081	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1371	75	154719	Invesco India Nifty Chemical Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.3714	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1372	75	154712	Invesco India Nifty India Defence Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.3632	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1373	87	153787	JioBlackRock Nifty 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.3576	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1374	87	153788	JioBlackRock Nifty Midcap 150 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.9248	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1375	87	153789	JioBlackRock Nifty Next 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.1150	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1376	87	153790	JioBlackRock Nifty Smallcap 250 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.9285	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1377	49	154798	Kotak Nifty 500 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.1300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1378	49	154571	Kotak Nifty Bank Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.4710	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1379	49	154754	Kotak Nifty Capital Markets Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.9860	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1380	49	154145	Kotak Nifty200 Value 30 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	8.9310	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1381	81	154720	Mirae Asset BSE Information Technology Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	11.3188	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1382	81	152972	Mirae Asset Nifty 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.6260	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1383	81	152976	Mirae Asset Nifty LargeMidcap 250 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.8821	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1384	81	152968	Mirae Asset Nifty Total Market Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.8646	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1385	4	154762	Motilal Oswal Nifty REITs & Realty Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.7657	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1386	70	154704	Navi Nifty Reits & Realty Index fund	Index Funds - Equity Funds	Direct	Growth	\N	9.6485	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1387	61	154822	quant Nifty 100 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.1208	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1388	61	154814	quant Nifty 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.1367	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1389	61	154818	quant Nifty Midcap 150 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.9564	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1390	67	143341	UTI - Nifty Next 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	25.1810	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1391	67	151764	UTI BSE Housing Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	12.7073	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1392	67	154699	UTI BSE India Sector Leaders Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.8671	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1393	67	149881	UTI BSE Low Volatility Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	15.0913	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1394	67	149803	UTI BSE Sensex Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	13.4735	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1395	67	148703	UTI Nifty 200 Momentum 30 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	19.8433	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1396	67	152859	UTI Nifty 200 Quality 30 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	8.3573	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1397	67	151739	UTI Nifty 500 Value 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	20.4153	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1398	67	153086	UTI Nifty Alpha Low-Volatility 30 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.1165	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1399	67	153270	UTI Nifty India Manufacturing Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	11.5996	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1400	67	153089	UTI Nifty Midcap 150 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.1045	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1401	67	150313	UTI Nifty Midcap 150 Quality 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	13.2505	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1402	67	153272	UTI Nifty Midsmallcap 400 Momentum Quality 100 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	11.2013	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1403	67	152864	UTI Nifty Private Bank Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.0440	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1404	67	151762	UTI Nifty50 Equal Weight Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	14.4696	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1405	67	154197	UTI Nifty500 Shariah Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.6174	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1406	88	153932	Zerodha BSE SENSEX Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	8.9866	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1407	88	152157	Zerodha ELSS Tax Saver Nifty LargeMidcap 250 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	13.4900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1408	88	153906	Zerodha Nifty 50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	9.2368	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1409	88	152156	Zerodha Nifty LargeMidcap 250 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	13.4608	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1410	88	154306	Zerodha Nifty MidSmallcap400 50:50 Index Fund	Index Funds - Equity Funds	Direct	Growth	\N	10.4113	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1411	2	154793	HDFC Nifty LargeMidcap250 Plus 8-13 yr G-sec 70:30 Index Fund	Index Funds - Hybrid Fund	Direct	Growth	\N	10.1669	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1412	81	154493	Mirae Asset Nifty200 Momentum 30 Plus 8-13yr G-Sec 75:25 Index Fund	Index Funds - Hybrid Fund	Direct	Growth	\N	9.5957	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1413	88	154321	Zerodha Nifty LargeMidcap250 Plus 8-13 Yr G-Sec 70:30 Index Fund	Index Funds - Hybrid Fund	Direct	Growth	\N	9.6774	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1414	88	154436	Zerodha Life Cycle Fund 2036	Life Cycle Funds - Life Cycle Fund with Maturity of 10 Years	Direct	Growth	\N	9.4081	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1415	88	154437	Zerodha Life Cycle Fund 2041	Life Cycle Funds - Life Cycle Fund with Maturity of 15 Years	Direct	Growth	\N	9.3309	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1416	81	154775	Mirae Asset Life Cycle Fund 2056	Life Cycle Funds - Life Cycle Fund with Maturity of 30 Years	Direct	Growth	\N	9.9820	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1417	88	154697	Zerodha Life Cycle Fund 2031	Life Cycle Funds - Life Cycle Fund with Maturity of 5 Years	Direct	Growth	\N	9.7404	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1418	50	132185	Aditya Birla Sun Life Aggressive Hybrid Omni FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	45.2711	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1419	50	132183	Aditya Birla Sun Life Conservative Hybrid Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	37.4586	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1420	50	132186	Aditya Birla Sun Life Dynamic Asset Allocation Omni FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	59.9738	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1422	50	131898	Aditya Birla Sun Life Income Plus Arbitrage Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	42.3239	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1423	50	131865	Aditya Birla Sun Life Multi Asset Omni FoF	Other Scheme - FoF Domestic	Direct	Growth	\N	38.9626	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1424	50	150688	Aditya Birla Sun Life Multi-Asset Passive FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	16.9292	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1425	94	153827	ANGEL ONE GOLD ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	12.6984	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1426	94	154206	ANGEL ONE SILVER ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	6.3532	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1427	51	118485	Bandhan Aggressive Hybrid Passive FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	50.5422	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1428	51	118486	Bandhan Conservative Hybrid Passive FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	36.5514	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1429	51	154129	Bandhan Gold ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	9.1245	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1430	51	118410	Bandhan Income Plus Arbitrage Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	49.4668	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1431	51	118489	Bandhan Multi-Asset Passive FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	42.2953	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1432	51	154136	Bandhan Silver ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	5.9717	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1433	69	153536	Baroda BNP Paribas Income Plus Arbitrage Active Fund of Funds	Other Scheme - FoF Domestic	Direct	Growth	\N	10.7965	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1434	52	152183	DSP Gold ETF Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	21.9216	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1435	52	130493	DSP Income Plus Arbitrage Omni FoF	Other Scheme - FoF Domestic	Direct	Growth	\N	23.8928	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1436	52	154167	DSP Multi Asset Omni Fund of Funds	Other Scheme - FoF Domestic	Direct	Growth	\N	9.9299	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1437	52	153487	DSP Silver ETF Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	18.7731	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1438	63	149401	BHARAT Bond ETF FOF - April 2032	Other Scheme - FoF Domestic	Direct	Growth	\N	13.1887	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1439	63	150989	BHARAT Bond ETF FOF - April 2033	Other Scheme - FoF Domestic	Direct	Growth	\N	12.8523	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1440	63	147857	Bharat Bond FOF - April 2030	Other Scheme - FoF Domestic	Direct	Growth	\N	15.8609	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1441	63	148446	BHARAT Bond FOF- April 2025	Other Scheme - FoF Domestic	Direct	Growth	\N	12.8931	2025-04-16	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1442	63	148450	BHARAT Bond FOF- April 2031	Other Scheme - FoF Domestic	Direct	Growth	\N	14.0969	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1443	63	150581	Edelweiss Gold and Silver ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	29.2330	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1444	63	154208	Edelweiss Gold ETF Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	8.6448	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1445	63	153712	Edelweiss Income Plus Arbitrage Omni Fund of Funds	Other Scheme - FoF Domestic	Direct	Growth	\N	10.6975	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1446	63	153776	Edelweiss Multi Asset Omni Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	10.8946	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1447	63	154072	Edelweiss Silver ETF Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	7.9429	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1448	47	118543	Franklin India Dynamic Asset Allocation Active Fund of Funds	Other Scheme - FoF Domestic	Direct	Growth	\N	184.5954	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1449	47	132989	Franklin India Income Plus Arbitrage Active Fund of Funds	Other Scheme - FoF Domestic	Direct	Growth	\N	25.5078	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1450	2	153860	HDFC Diversified Equity All Cap Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	9.6798	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1451	2	119132	HDFC Gold ETF Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	43.4533	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.476073+05:30	2026-11-01 14:25:58.901935+05:30
1466	5	154449	ICICI Prudential Multi-Asset Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	9.6981	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1467	5	148822	ICICI Prudential Nifty 100 Low Volatility 30 ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	17.4249	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1468	5	149158	ICICI Prudential Nifty Alpha Low - Volatility 30 ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	14.1237	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1469	5	153394	ICICI Prudential Nifty EV & New Age Automotive ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	11.0540	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1470	5	149441	ICICI Prudential Passive Multi-Asset Fund of Funds	Other Scheme - FoF Domestic	Direct	Growth	\N	16.5777	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1471	5	149775	ICICI Prudential Silver ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	27.7822	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1472	49	119781	Kotak Gold Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	56.2635	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1473	49	153921	Kotak Gold Silver Passive FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	12.8850	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1474	49	150822	Kotak Income Plus Arbitrage Omni FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	13.2536	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1475	49	119777	Kotak Multi Asset Omni FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	261.2170	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1476	49	154275	Kotak Multi Factor Passive FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	10.4070	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1477	49	151603	Kotak Silver ETF Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	24.2832	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1478	64	151974	LIC MF Gold ETF Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	37.9044	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1479	4	149240	Motilal Oswal 5 Year G-Sec Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	13.1765	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1480	4	148750	Motilal Oswal Asset Allocation Fund of Fund- Conservative	Other Scheme - FoF Domestic	Direct	Growth	\N	17.5504	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1481	4	154112	Motilal Oswal Diversified Equity Flexicap Passive Fund of Funds	Other Scheme - FoF Domestic	Direct	Growth	\N	9.9739	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1482	4	150642	Motilal Oswal Gold and Silver Passive Fund of Funds	Other Scheme - FoF Domestic	Direct	Growth	\N	27.0598	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1483	3	148642	Nippon India Diversified Equity Flexicap Passive FoF	Other Scheme - FoF Domestic	Direct	Growth	\N	20.1703	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1484	3	118663	Nippon India Gold Savings Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	55.5280	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1485	3	153600	Nippon India Income Plus Arbitrage Active Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	10.7335	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1486	3	148666	Nippon India Multi - Asset Omni FoF	Other Scheme - FoF Domestic	Direct	Growth	\N	23.6451	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1487	3	146513	Nippon India Nifty Next 50 Junior BeES FoF	Other Scheme - FoF Domestic	Direct	Growth	\N	25.5156	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1488	3	149760	Nippon India Silver ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	27.6103	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1489	59	112039	Quantum Diversified Equity All Cap Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	82.3430	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1490	59	115132	Quantum Gold ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	53.4126	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1491	59	117608	Quantum Multi Asset Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	36.0739	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1492	59	150390	Quantum Nifty 50 ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	13.7522	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1493	6	153832	SBI Dynamic Asset Allocation Active FoF	Other Scheme - FoF Domestic	Direct	Growth	\N	10.0557	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1494	6	119788	SBI GOLD FUND	Other Scheme - FoF Domestic	Direct	Growth	\N	42.4995	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1495	6	153498	SBI Income Plus Arbitrage Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	10.8067	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1496	6	152735	SBI Silver ETF Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	19.3576	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1497	54	154123	Sundaram Income Plus Arbitrage Active FoF	Other Scheme - FoF Domestic	Direct	Growth	\N	10.4448	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1498	55	152287	Tata Gold ETF Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	21.4196	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1499	55	153513	Tata Income Plus Arbitrage Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	10.7316	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1500	55	150344	Tata Nifty India Digital ETF Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	13.9104	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1501	55	152293	Tata Silver ETF Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	23.8298	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1502	65	154131	The Wealth Company Gold ETF FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	8.8701	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1503	57	153824	Union Diversified Equity All Cap Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	10.3485	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1504	57	153340	Union Gold ETF Fund of Fund	Other Scheme - FoF Domestic	Direct	Growth	\N	15.9338	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1505	57	153575	Union Income Plus Arbitrage Active FOF	Other Scheme - FoF Domestic	Direct	Growth	\N	10.5072	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1506	50	132140	Aditya Birla Sun Life Global Emerging Opportunities Fund	Other Scheme - FoF Overseas	Direct	Growth	\N	33.3797	2026-10-29	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1507	50	132009	Aditya Birla Sun Life Global Excellence Equity Fund Of Fund	Other Scheme - FoF Overseas	Direct	Growth	\N	46.4351	2026-10-29	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1508	50	152140	Aditya Birla Sun Life US Treasury 1-3 Year Bond ETFs Passive FOF	Other Scheme - FoF Overseas	Direct	Growth	\N	12.8651	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1509	50	152150	Aditya Birla Sun Life US Treasury 3-10 Year Bond ETFs Passive FOF	Other Scheme - FoF Overseas	Direct	Growth	\N	12.9006	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1510	51	149098	Bandhan US specific Equity Active FOF	Other Scheme - FoF Overseas	Direct	Growth	\N	20.1410	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1511	51	151548	Bandhan US Treasury Bond 0-1 year specific Debt Passive FOF	Other Scheme - FoF Overseas	Direct	Growth	\N	13.4756	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1512	69	150285	Baroda BNP Paribas Aqua Fund of Fund	Other Scheme - FoF Overseas	Direct	Growth	\N	16.4879	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1513	52	119275	DSP Global Clean Energy Overseas Equity Omni FoF	Other Scheme - FoF Overseas	Direct	Growth	\N	27.7756	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1514	52	149816	DSP Global Innovation Overseas Equity Omni FoF	Other Scheme - FoF Overseas	Direct	Growth	\N	22.6001	2026-10-29	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1515	52	152528	DSP US Specific Debt Passive FoF	Other Scheme - FoF Overseas	Direct	Growth	\N	12.3780	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1516	52	119252	DSP US Specific Equity Omni FoF	Other Scheme - FoF Overseas	Direct	Growth	\N	100.2960	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1517	52	119277	DSP World Gold Mining Overseas Equity Omni FoF	Other Scheme - FoF Overseas	Direct	Growth	\N	55.2980	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1518	52	119279	DSP World Mining Overseas Equity Omni FoF	Other Scheme - FoF Overseas	Direct	Growth	\N	31.8755	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1519	63	140256	Edelweiss ASEAN Equity Off-shore Fund	Other Scheme - FoF Overseas	Direct	Growth	\N	38.6210	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1520	63	140327	Edelweiss Emerging Markets Opportunities Equity Offshore Fund	Other Scheme - FoF Overseas	Direct	Growth	\N	28.3401	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1521	63	140296	Edelweiss Europe Dynamic Equity Offshore Fund	Other Scheme - FoF Overseas	Direct	Growth	\N	33.5360	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1522	63	140243	Edelweiss Greater China Equity Off-shore Fund	Other Scheme - FoF Overseas	Direct	Growth	\N	63.8660	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1523	63	148063	Edelweiss US Technology Equity Fund of Fund	Other Scheme - FoF Overseas	Direct	Growth	\N	37.7995	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1524	63	140274	Edelweiss US Value Equity Offshore Fund	Other Scheme - FoF Overseas	Direct	Growth	\N	49.7922	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1525	47	118551	Franklin U. S. Opportunities Equity Active Fund of Funds	Other Scheme - FoF Overseas	Direct	Growth	\N	99.0941	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1526	5	123654	ICICI Prudential Global Stable Equity Fund (FOF)	Other Scheme - FoF Overseas	Direct	Growth	\N	37.3600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1527	5	149455	ICICI Prudential Strategic Metal and Energy Equity Fund of Fund	Other Scheme - FoF Overseas	Direct	Growth	\N	34.3290	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1528	49	148662	Kotak US Specific Equity Passive FOF	Other Scheme - FoF Overseas	Direct	Growth	\N	27.5241	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1529	68	149230	Mahindra Manulife Asia Pacific REITs FOF	Other Scheme - FoF Overseas	Direct	Growth	\N	10.6992	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1530	4	152090	Motilal Oswal Developed Market Ex US ETFs Overseas Equity Passive FOF	Other Scheme - FoF Overseas	Direct	Growth	\N	18.1983	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1531	53	138456	PGIM India Emerging Markets Equity Fund of Fund	Other Scheme - FoF Overseas	Direct	Growth	\N	22.6600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1532	53	138528	PGIM India Global Equity Opportunities Fund of Fund	Other Scheme - FoF Overseas	Direct	Growth	\N	51.4000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1639	2	151495	HDFC Nifty G-Sec Apr 2029 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.9794	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1533	53	149298	PGIM India Global Select Real Estate Securities Fund of Fund	Other Scheme - FoF Overseas	Direct	Growth	\N	13.1500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1534	6	148760	SBI US Specific Equity Active FoF	Other Scheme - FoF Overseas	Direct	Growth	\N	24.4960	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1535	54	119602	Sundaram Global Brand Theme-Equity Active FOF	Other Scheme - FoF Overseas	Direct	Growth	\N	47.6849	2026-10-29	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1536	94	153826	ANGEL ONE GOLD ETF	Other Scheme - Gold ETF	Direct	Growth	\N	13.0152	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1537	79	154294	HSBC Gold ETF	Other Scheme - Gold ETF	Direct	Growth	\N	121.2320	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1538	3	140088	Nippon India ETF Gold BeES	Other Scheme - Gold ETF	Direct	Growth	\N	115.0248	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1539	57	153337	Union Gold ETF	Other Scheme - Gold ETF	Direct	Growth	\N	136.3604	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1540	50	150702	Aditya Birla Sun Life Crisil IBX 50:50 Gilt Plus SDL Apr 2028 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.3854	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1541	50	150353	Aditya Birla Sun Life Crisil IBX 60:40 SDL+AAA PSU-APR 2027 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.2543	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1542	50	150778	Aditya Birla Sun Life Crisil IBX Gilt -Apr 2029 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.3915	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1543	50	151577	Aditya Birla Sun Life Crisil IBX Gilt Apr 2028 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.7059	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1544	50	152267	Aditya Birla Sun Life Crisil IBX Gilt April 2033 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.0271	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1545	50	152659	Aditya Birla Sun Life Crisil IBX Gilt June 2027 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.7318	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1546	50	151427	Aditya Birla Sun Life CRISIL IBX SDL Jun 2032 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.8782	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1547	50	153030	Aditya Birla Sun Life Crisil-IBX AAA Financial Services Index-Sep 2027 Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.4760	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1548	50	152947	Aditya Birla Sun Life Crisil-IBX AAA NBFC-HFC INDEX-Sep 2026 Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.5541	2026-09-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1549	50	153179	Aditya Birla Sun Life Crisil-IBX Financial Services 3 to 6 months Debt Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.3719	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1550	50	153443	Aditya Birla Sun Life Crisil-IBX Financial Services 9-12 Months Debt Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.1085	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1551	50	119648	Aditya Birla Sun Life Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	240.9724	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.5192+05:30	2026-11-01 14:25:58.953525+05:30
1562	51	152844	Bandhan BSE Healthcare Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.5831	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1563	51	153838	Bandhan BSE India Sector Leaders Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.2302	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1564	51	150871	BANDHAN CRISIL IBX 90:10 SDL PLUS GILT - APRIL 2032 INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	13.0522	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1565	51	150868	BANDHAN CRISIL IBX 90:10 SDL PLUS GILT - NOV 2026 INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	13.1751	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1566	51	150888	BANDHAN CRISIL IBX 90:10 SDL PLUS GILT - SEPTEMBER 2027 INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	13.2088	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1567	51	150746	BANDHAN CRISIL IBX GILT APRIL 2026 INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	12.7711	2026-04-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1568	51	148792	BANDHAN CRISIL IBX GILT APRIL 2028 INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	14.0118	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1569	51	151408	BANDHAN CRISIL IBX GILT APRIL 2032 INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	12.9238	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1570	51	148789	BANDHAN CRISIL IBX GILT JUNE 2027 INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	13.9713	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1571	51	153389	Bandhan CRISIL-IBX 10:90 Gilt Plus SDL Index - Dec 2029 Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.0184	2026-09-11	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1572	51	153407	Bandhan CRISIL-IBX Financial Services 3-6 Months Debt Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.1752	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1573	51	149832	BANDHAN NIFTY 100 INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	14.4122	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1574	51	153114	Bandhan Nifty 200 Quality 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.0119	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1575	51	118482	BANDHAN Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	51.6725	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1576	51	153003	Bandhan Nifty 500 Momentum 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.6190	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1577	51	152990	Bandhan Nifty 500 Value 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.3859	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1578	51	152177	Bandhan Nifty Alpha 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.6893	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1579	51	153213	Bandhan Nifty Alpha Low Volatility 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.5691	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1580	51	152793	BANDHAN NIFTY BANK INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	10.7495	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1581	51	152041	Bandhan Nifty IT Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.1298	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1582	51	152855	Bandhan Nifty Midcap 150 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.5850	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1583	51	153350	Bandhan Nifty Next 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.9612	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1584	51	152264	BANDHAN Nifty Smallcap 250 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.1538	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1585	51	152716	BANDHAN NIFTY TOTAL MARKET INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	9.6468	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1586	51	150636	BANDHAN Nifty100 Low Volatility 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	15.0091	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1587	51	150591	BANDHAN NIFTY200 MOMENTUM 30 INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	14.6083	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1588	69	152329	Baroda BNP Paribas Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.8954	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1589	69	153000	Baroda BNP Paribas Nifty Midcap 150 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.1250	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1590	69	151283	Baroda BNP Paribas Nifty SDL December 2026 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.8756	2026-08-20	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1591	69	152931	Baroda BNP Paribas Nifty200 Momentum 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	7.5558	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1592	52	153219	DSP BSE SENSEX Next 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.3940	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1593	52	151329	DSP CRISIL-IBX 50:50 Gilt Plus SDL - April 2033 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.8993	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1594	52	141877	DSP Nifty 50 Equal Weight Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	26.1394	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1595	52	146376	DSP Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	22.7857	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1596	52	154088	DSP Nifty 500 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.1471	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1597	52	152654	DSP Nifty Bank Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.2799	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1598	52	153594	DSP Nifty Healthcare Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.7057	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1599	52	153590	DSP Nifty IT Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.5966	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1600	52	154014	DSP Nifty Midcap 150 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.6142	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1601	52	150428	DSP Nifty Midcap 150 Quality 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.6603	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1602	52	146381	DSP Nifty Next 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	26.8883	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1603	52	153348	DSP Nifty Private Bank Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.1465	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1604	52	149970	DSP Nifty SDL Plus G-Sec Jun 2028 30:70 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.3838	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1605	52	151373	DSP Nifty SDL Plus G-Sec Sep 2027 50:50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.0202	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1606	52	154018	DSP Nifty Smallcap 250 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.3006	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1607	52	152243	DSP Nifty Smallcap250 Quality 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.2774	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1608	52	152814	DSP Nifty Top 10 Equal Weight Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.8675	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1609	52	153801	DSP Nifty500 Flexicap Quality 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.2120	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1610	63	153497	Edelweiss BSE Internet Economy Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.0074	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1611	63	150671	Edelweiss CRISIL IBX 50:50 Gilt Plus SDL April 2037 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.2115	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1612	63	150727	Edelweiss CRISIL IBX 50:50 Gilt Plus SDL June 2027 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.3063	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1613	63	150807	Edelweiss CRISIL IBX 50:50 Gilt Plus SDL Sep 2028 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.2997	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1614	63	151365	Edelweiss CRISIL IBX 50:50 Gilt Plus SDL Short Duration Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.8152	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1615	63	153335	Edelweiss CRISIL IBX AAA Bond NBFC HFC Jun 2027 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.2927	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1616	63	153115	Edelweiss CRISIL IBX AAA Financial Services Bond - Jan 2028 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.4220	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1617	63	149950	Edelweiss CRISIL PSU Plus SDL 50:50 Oct 2025 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.3889	2025-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1618	63	148555	Edelweiss MSCI India Domestic & World Healthcare 45 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	25.2802	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1619	63	149254	Edelweiss Nifty 100 Quality 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	14.2552	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1620	63	149250	Edelweiss Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.6986	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1621	63	152616	Edelweiss Nifty Alpha Low Volatility 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.4074	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1622	63	149343	Edelweiss NIFTY Large Midcap 250 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	16.2490	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1623	63	154310	Edelweiss Nifty LargeMidcap250 Plus 8-13yr G-Sec 70:30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.2633	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1624	63	150902	Edelweiss Nifty Midcap150 Momentum 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	17.5694	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1625	63	150899	Edelweiss Nifty Next 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	15.8570	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1626	63	148795	Edelweiss Nifty PSU Bond Plus SDL Apr 2026 50:50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.7188	2026-04-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1627	63	149247	Edelweiss NIFTY PSU Bond Plus SDL Apr 2027 50:50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.4925	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1628	63	150892	Edelweiss Nifty Smallcap 250 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	17.4893	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1629	63	152985	Edelweiss Nifty500 Multicap Momentum Quality 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.4409	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1630	47	118581	Franklin India NSE Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	197.4035	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1631	2	151728	HDFC BSE 500 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	14.8108	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1632	2	153959	HDFC BSE India Sector Leaders Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.0535	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1633	2	119065	HDFC BSE Sensex Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	712.9588	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1634	2	153517	HDFC CRISIL-IBX Financial Services 3-6 Months Debt Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.0478	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1635	2	154308	HDFC CRISIL-IBX Financial Services 9-12 Months Debt Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.4116	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1636	2	149870	HDFC NIFTY 100 Equal Weight Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	16.5226	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1637	2	149868	HDFC NIFTY 100 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	14.3251	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1638	2	119063	HDFC Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	225.6639	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1640	2	150845	HDFC Nifty G-Sec Dec 2026 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.1412	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1641	2	150847	HDFC Nifty G-Sec July 2031 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.1511	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1642	2	151181	HDFC Nifty G-Sec Jun 2027 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.0641	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1643	2	151489	HDFC Nifty G-Sec Jun 2036 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.8886	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1644	2	151183	HDFC Nifty G-Sec Sep 2032 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.9948	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1645	2	154179	HDFC Nifty India Consumption Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.3422	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1646	2	153097	HDFC Nifty India Digital Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.6876	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1647	2	152889	HDFC NIFTY LargeMidcap 250 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.5208	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1648	2	151724	HDFC NIFTY Midcap 150 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	17.9934	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1649	2	149288	HDFC NIFTY Next 50 index Fund	Other Scheme - Index Funds	Direct	Growth	\N	16.0340	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1650	2	152521	HDFC NIFTY Realty Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.1427	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1651	2	151456	HDFC Nifty SDL Oct 2026 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.9297	2026-10-14	\N	\N	\N	\N	\N	2026-11-01 14:25:44.553174+05:30	2026-11-01 14:25:59.017707+05:30
1660	5	153411	ICICI Prudential CRISIL-IBX Financial Services 3-6 Months Debt Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.1547	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1661	5	149219	ICICI Prudential NASDAQ 100 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	23.4994	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1662	5	150452	ICICI Prudential Nifty 200 Momentum 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	15.5681	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1663	5	153161	ICICI Prudential Nifty 500 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.8929	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1664	5	150643	ICICI Prudential Nifty Auto Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	20.5588	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1665	5	149858	ICICI Prudential Nifty Bank Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	15.7913	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1666	5	150733	ICICI Prudential Nifty G-Sec Dec 2030 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.3059	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1667	5	150468	ICICI Prudential Nifty IT Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.6221	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1668	5	152482	ICICI Prudential Nifty LargeMidcap 250 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.6949	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1669	5	149389	ICICI Prudential Nifty Midcap 150 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	18.8481	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1670	5	120684	ICICI Prudential Nifty Next 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	63.0251	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1671	5	150930	ICICI Prudential Nifty Pharma Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	20.9974	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1672	5	153679	ICICI Prudential Nifty Private Bank Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.7194	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1673	5	149210	ICICI Prudential Nifty PSU Bond Plus SDL Sep 2027 40:60 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.4321	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1674	5	150729	ICICI Prudential Nifty SDL Dec 2028 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.3746	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1675	5	151211	ICICI Prudential Nifty SDL Sep 2026 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.9566	2026-09-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1676	5	149999	ICICI Prudential Nifty SDL Sep 2027 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.3161	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1677	5	149283	ICICI Prudential Nifty Smallcap 250 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	17.1852	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1678	5	153614	ICICI Prudential Nifty Top 15 Equal Weight Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.1157	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1679	5	153546	ICICI Prudential Nifty200 Quality 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.2223	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1680	5	152936	ICICI Prudential Nifty200 Value 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.2147	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1681	5	150639	ICICI Prudential Nifty50 Equal Weight Index Fund-	Other Scheme - Index Funds	Direct	Growth	\N	16.3051	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1682	5	152365	ICICI Prudential Nifty50 Value 20 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.7251	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1683	49	152039	Kotak BSE Housing Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.8240	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1684	49	152755	kotak BSE PSU Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.7020	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1685	49	153286	Kotak BSE Sensex Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.9550	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1686	49	153313	Kotak CRISIL- IBX AAA Bond Financial Services Index - Dec 2026 Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.2905	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1687	49	152869	Kotak CRISIL-IBX AAA Financial Services Index-Sep 2027 Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.6480	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1688	49	153372	Kotak CRISIL-IBX Financial Services 3-6 Months Debt Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.1556	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1689	49	153875	Kotak CRISIL-IBX Financial Services 9 to 12 Months Debt Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.6650	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1690	49	153146	Kotak Nifty 100 Equal Weight Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.4520	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1691	49	152663	Kotak NIFTY 100 Low Volatility 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.3157	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1692	49	151781	Kotak Nifty 200 Momentum 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.6690	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1693	49	153660	KOTAK NIFTY 200 QUALITY 30 INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	9.2620	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1694	49	153150	Kotak Nifty 50 Equal Weight Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.7130	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1695	49	148978	Kotak Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	15.3390	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1696	49	153680	Kotak Nifty AAA Bond Financial Services Mar 2028 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.7056	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1697	49	153781	Kotak Nifty Alpha 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.0850	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1698	49	154388	Kotak Nifty Alpha Low Volatility 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.5380	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1699	49	153353	Kotak Nifty Commodities Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.2530	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1700	49	151911	Kotak Nifty Financial Services Ex-Bank Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	14.8950	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1701	49	152098	Kotak Nifty G-Sec July 2033 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.2834	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1702	49	152870	Kotak Nifty India Tourism Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.2060	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1703	49	153401	Kotak Nifty Midcap 150 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.8330	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1704	49	152916	Kotak Nifty Midcap 150 Momentum 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.9960	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1705	49	152767	Kotak Nifty Midcap 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.1640	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1706	49	148745	Kotak Nifty Next 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	19.8818	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1707	49	149855	Kotak Nifty SDL Apr 2027 Top 12 Equal Weight Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.3266	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1708	49	149865	Kotak Nifty SDL Apr 2032 Top 12 Equal Weight Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.3234	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1709	49	151218	Kotak Nifty SDL Jul 2026 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.8125	2026-07-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1710	49	151420	Kotak Nifty SDL Jul 2033 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.8023	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1711	49	150725	Kotak Nifty SDL Plus AAA PSU Bond Jul 2028 60 - 40 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.2909	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1712	49	153223	Kotak Nifty SmallCap 250 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.8850	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1713	49	151649	Kotak Nifty Smallcap 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	21.7620	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1714	49	153461	Kotak Nifty Top 10 Equal Weight Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.9780	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1715	49	154032	Kotak Nifty500 Momentum 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.7460	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1716	64	120308	LIC MF BSE Sensex Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	150.2349	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1717	64	120307	LIC MF Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	138.1874	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1718	64	151937	LIC MF Nifty Next 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	55.6769	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1719	4	153596	Motilal Oswal BSE 1000 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.5000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1720	4	154364	Motilal Oswal BSE Clean Environment Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.4641	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1721	4	149800	Motilal Oswal Nifty 200 Momentum 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	14.2697	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1722	4	147794	Motilal Oswal Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	20.1368	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1723	4	147625	Motilal Oswal Nifty 500 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	25.6182	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1724	4	152875	Motilal Oswal Nifty 500 Momentum 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	7.9914	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1725	4	147620	Motilal Oswal Nifty Bank Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	20.3483	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1726	4	153138	Motilal Oswal Nifty Capital Market Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.2107	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1727	4	152712	Motilal Oswal Nifty India Defence Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.3957	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1728	4	151814	Motilal Oswal Nifty Microcap 250 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	17.3683	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1729	4	147622	Motilal Oswal Nifty Midcap 150 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	38.2304	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1730	4	153027	Motilal Oswal Nifty MidSmall Financial Services Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.0340	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1731	4	153023	Motilal Oswal Nifty MidSmall Healthcare Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.5298	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1732	4	153025	Motilal Oswal Nifty MidSmall India Consumption Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.9787	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1733	4	147796	Motilal Oswal Nifty Next 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	24.3608	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1734	4	147623	Motilal Oswal Nifty Smallcap 250 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	37.5727	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1735	4	148381	Motilal Oswal S&P 500 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	33.2189	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1736	70	152062	NAVI BSE SENSEX INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	11.6123	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1737	70	149039	Navi Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	15.2396	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1738	70	152751	Navi Nifty 500 Multicap 50:25:25 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.5594	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1739	70	149804	Navi Nifty Bank Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	14.4346	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1740	70	150515	Navi Nifty India Manufacturing Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	18.1449	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1741	70	154027	Navi Nifty Midsmallcap 400 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.8843	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1742	70	149447	Navi Nifty Next 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	16.1686	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1743	70	153362	Navi Nifty Smallcap250 Momentum Quality 100 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.4781	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1744	70	152535	Navi NiftyIT Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.7600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1745	3	153567	Nippon India BSE Sensex Next 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.2384	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1746	3	152992	Nippon India CRISIL - IBX AAA Financial Services - Dec 2026 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.5671	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1747	3	152996	Nippon India CRISIL - IBX AAA Financial Services - Jan 2028 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.4894	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1748	3	154271	Nippon India CRISIL-IBX Financial Services 3-6 Months Debt Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.4525	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1749	3	154252	Nippon India CRISIL-IBX Financial Services 9-12 Months Debt Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.4112	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1750	3	118791	Nippon India Index Fund - BSE Sensex Plan	Other Scheme - Index Funds	Direct	Growth	\N	40.5367	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1751	3	118741	Nippon India Index Fund - Nifty 50 Plan	Other Scheme - Index Funds	Direct	Growth	\N	42.6051	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.593149+05:30	2026-11-01 14:25:59.080468+05:30
1757	3	150012	Nippon India Nifty AAA CPSE Bond Plus SDL - Apr 2027 Maturity 60:40 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.2566	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1758	3	150754	Nippon India Nifty AAA PSU Bond Plus SDL - Sep 2026 Maturity 50:50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.0923	2026-09-02	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1759	3	150487	Nippon India Nifty Alpha Low Volatility 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	15.0699	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1760	3	153064	Nippon India Nifty Auto Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.9128	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1761	3	152389	Nippon India Nifty Bank Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.8102	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1762	3	150920	Nippon India Nifty G-Sec Jun 2036 Maturity Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.9909	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1763	3	151440	Nippon India Nifty G-Sec Oct 2028 Maturity Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.9899	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1764	3	150906	Nippon India Nifty G-Sec Sep 2027 Maturity Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.0278	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1765	3	153806	Nippon India Nifty India Manufacturing Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.4143	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1766	3	152392	Nippon India Nifty IT Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.9735	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1767	3	148726	Nippon India Nifty Midcap 150 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	24.4198	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1768	3	153060	Nippon India Nifty Realty Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	7.5486	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1769	3	150824	Nippon India Nifty SDL Plus G-Sec - Jun 2028 Maturity 70:30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.1669	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1770	3	151390	Nippon India Nifty SDL Plus G-Sec - Jun 2029 Maturity 70:30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.9463	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1771	3	148519	Nippon India Nifty Smallcap 250 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	33.2373	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1772	53	151407	PGIM India CRISIL IBX Gilt Index - Apr 2028 Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.9000	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1773	6	153432	SBI BSE PSU BANK INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	13.2972	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1774	6	151769	SBI BSE Sensex Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.2944	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1775	6	149474	SBI CPSE Bond Plus SDL Sep 2026 50:50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.2629	2026-09-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1776	6	150706	SBI CRISIL IBX Gilt Index - April 2029 Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.3432	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1777	6	150681	SBI CRISIL IBX Gilt Index - June 2036 Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.2860	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1778	6	150711	SBI CRISIL IBX SDL Index - September 2027 Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.3122	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1779	6	154370	SBI CRISIL-IBX 10:90 Gilt + SDL Index - Dec 2029 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.1958	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1780	6	154331	SBI CRISIL-IBX Financial Services 3-6 Months Debt Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.3394	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1781	6	154334	SBI CRISIL-IBX Financial Services 9-12 Months Debt Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.3056	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1782	6	152908	SBI Nifty 500 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.1368	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1783	6	153250	SBI Nifty Bank Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.9768	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1784	6	154372	SBI Nifty G-sec Jul 2031 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.1186	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1785	6	119827	SBI NIFTY INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	215.7578	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1786	6	153015	SBI Nifty India Consumption Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.6847	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1787	6	153320	SBI Nifty IT Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.2790	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1788	6	150673	SBI Nifty Midcap 150 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	18.3624	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1789	6	148945	SBI Nifty Next 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	18.8108	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1790	6	150677	SBI Nifty Smallcap 250 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	18.2632	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1791	6	153718	SBI Nifty100 Low Volatility 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.6575	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1792	6	153662	SBI Nifty200 Momentum 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.0762	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1793	6	153555	SBI Nifty200 Quality 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.3691	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1794	6	152370	SBI Nifty50 Equal Weight Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.6629	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1795	54	149483	Sundaram Nifty 100 Equal Weight Fund (Formerly Known as Principal Nifty 100 Equal Weight Fund)	Other Scheme - Index Funds	Direct	Growth	\N	183.1442	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1796	55	154066	Tata BSE Multicap Consumption 50:30:20 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.0435	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1797	55	153420	Tata BSE Quality Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.4229	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1798	55	153132	Tata BSE Select Business Groups Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.6472	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1799	55	119287	Tata BSE Sensex Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	199.5165	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1800	55	150692	TATA CRISIL-IBX GILT INDEX - APRIL 2026 INDEX FUND	Other Scheme - Index Funds	Direct	Growth	\N	12.6722	2026-02-13	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1801	55	119288	Tata Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	156.9608	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1802	55	152557	Tata Nifty Auto Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.6008	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1803	55	152951	Tata Nifty Capital Markets Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.9857	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1804	55	152577	Tata Nifty Financial Services Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.6365	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1805	55	151301	Tata Nifty G-Sec Dec 2026 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	12.9528	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1806	55	151273	Tata Nifty G-Sec Dec 2029 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.0211	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1807	55	152742	Tata Nifty India Tourism Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.7119	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1808	55	153581	Tata Nifty Midcap 150 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.0239	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1809	55	150738	Tata Nifty Midcap 150 Momentum 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	17.4755	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1810	55	152564	Tata Nifty MidSmall Healthcare Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	15.2425	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1811	55	153858	Tata Nifty Next 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	9.9962	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1812	55	152570	Tata Nifty Realty Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.3630	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1813	55	150326	Tata Nifty SDL Plus AAA PSU Bond Dec 2027 60 40 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	13.4034	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1814	55	152836	Tata Nifty200 Alpha 30 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	8.3999	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1815	55	152588	Tata Nifty500 Multicap India Manufacturing 50:30:20 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	11.5737	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1816	55	152595	Tata Nifty500 Multicap Infrastructure 50:30:20 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	10.3483	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1817	72	118881	Taurus Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	46.8524	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1818	67	120716	UTI Nifty 50 Index Fund	Other Scheme - Index Funds	Direct	Growth	\N	162.3751	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1819	94	153451	ANGEL ONE NIFTY 1D RATE LIQUID ETF - GROWTH	Other Scheme - Other  ETFs	Direct	Growth	\N	1083.8635	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1820	94	153531	ANGEL ONE NIFTY 50 ETF	Other Scheme - Other  ETFs	Direct	Growth	\N	9.5356	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1821	94	153332	ANGEL ONE NIFTY TOTAL MARKET ETF	Other Scheme - Other  ETFs	Direct	Growth	\N	11.1930	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1822	94	153957	ANGEL ONE NIFTY TOTAL MARKET MOMENTUM QUALITY 50 ETF	Other Scheme - Other  ETFs	Direct	Growth	\N	9.5801	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1823	94	154205	ANGEL ONE SILVER ETF	Other Scheme - Other  ETFs	Direct	Growth	\N	6.9648	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1824	3	140107	CPSE ETF	Other Scheme - Other  ETFs	Direct	Growth	\N	88.5277	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1825	3	153569	Nippon India BSE Sensex Next 30 ETF	Other Scheme - Other  ETFs	Direct	Growth	\N	39.6400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1826	3	131331	Nippon India ETF BSE Sensex	Other Scheme - Other  ETFs	Direct	Growth	\N	857.2401	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1827	3	147579	Nippon India ETF BSE Sensex Next 50	Other Scheme - Other  ETFs	Direct	Growth	\N	85.3889	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1828	3	140095	Nippon India ETF Hang Seng BeES	Other Scheme - Other  ETFs	Direct	Growth	\N	420.2847	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1829	3	121146	Nippon India ETF Nifty 100	Other Scheme - Other  ETFs	Direct	Growth	\N	254.5106	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1830	3	140086	Nippon India ETF Nifty 1D Rate Liquid BeES	Other Scheme - Other  ETFs	Direct	Growth	\N	1000.0000	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1831	3	148800	Nippon India ETF Nifty 5 yr Benchmark G-Sec	Other Scheme - Other  ETFs	Direct	Growth	\N	65.2957	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1832	3	140084	Nippon India ETF Nifty 50 BeES	Other Scheme - Other  ETFs	Direct	Growth	\N	263.0385	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1833	3	140094	Nippon India ETF Nifty 50 Shariah BeES	Other Scheme - Other  ETFs	Direct	Growth	\N	450.5531	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1834	3	134782	Nippon India ETF Nifty 50 Value 20	Other Scheme - Other  ETFs	Direct	Growth	\N	134.1736	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1835	3	139496	Nippon India ETF Nifty 8-13 yr G-Sec Long Term Gilt	Other Scheme - Other  ETFs	Direct	Growth	\N	29.2293	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1836	3	140087	Nippon India ETF Nifty Bank BeES	Other Scheme - Other  ETFs	Direct	Growth	\N	566.8347	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1837	3	128639	Nippon India ETF Nifty Dividend Opportunities 50	Other Scheme - Other  ETFs	Direct	Growth	\N	74.0338	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1838	3	128331	Nippon India ETF Nifty India Consumption	Other Scheme - Other  ETFs	Direct	Growth	\N	123.6808	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1839	3	140102	Nippon India ETF Nifty Infrastructure BeES	Other Scheme - Other  ETFs	Direct	Growth	\N	910.0712	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1840	3	148408	Nippon India ETF Nifty IT	Other Scheme - Other  ETFs	Direct	Growth	\N	36.3474	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1841	3	146271	Nippon India ETF Nifty Midcap 150	Other Scheme - Other  ETFs	Direct	Growth	\N	217.9642	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1842	3	140085	Nippon India ETF Nifty Next 50 Junior BeES	Other Scheme - Other  ETFs	Direct	Growth	\N	733.0688	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1843	3	140089	Nippon India ETF Nifty PSU Bank BeES	Other Scheme - Other  ETFs	Direct	Growth	\N	91.9375	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1844	3	148798	Nippon India ETF Nifty SDL Apr 2026 Top 20 Equal Weight	Other Scheme - Other  ETFs	Direct	Growth	\N	137.8305	2026-04-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1845	3	153725	Nippon India Nifty 1D Rate Liquid ETF- Growth	Other Scheme - Other  ETFs	Direct	Growth	\N	1062.2357	2026-11-01	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1846	3	149465	Nippon India Nifty Auto ETF	Other Scheme - Other  ETFs	Direct	Growth	\N	263.0799	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1847	3	153810	Nippon India Nifty India Manufacturing ETF	Other Scheme - Other  ETFs	Direct	Growth	\N	149.8154	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1848	3	149008	Nippon India Nifty Pharma ETF	Other Scheme - Other  ETFs	Direct	Growth	\N	27.8861	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1849	3	149758	Nippon India Silver ETF	Other Scheme - Other  ETFs	Direct	Growth	\N	173.4303	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1850	50	149291	Aditya Birla Sun Life US Equity Passive FOF	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	22.2048	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1851	46	148485	Axis Global Equity Alpha Fund of Fund	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	26.1019	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.625915+05:30	2026-11-01 14:25:59.133487+05:30
1855	46	152240	Axis US Specific Treasury Dynamic Debt Passive FOF	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	12.1034	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1856	79	127071	HSBC Asia Pacific (Ex Japan) Dividend Yield Fund	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	36.8863	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1857	79	120035	HSBC Brazil Fund	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	10.0586	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1858	79	120043	HSBC Global Emerging Markets Fund	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	33.9474	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1859	75	149961	Invesco India - Invesco EQQQ Nasdaq-100 ETF Fund of Fund	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	25.2997	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1860	75	148614	Invesco India - Invesco Global Consumer Trends Fund of Fund	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	11.2577	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1861	75	129188	Invesco India - Invesco Global Equity Income Fund of Fund	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	42.1420	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1862	75	126353	Invesco India - Invesco Pan European Equity Fund of Fund	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	27.8925	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1863	49	119779	Kotak Global Emerging Market Overseas Equity Active FOF	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	39.1400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1864	49	149059	Kotak Global Innovation Overseas Equity Active FOF	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	15.2686	2026-10-29	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1865	49	148646	Kotak International REIT Overseas Equity Active FOF	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	11.7602	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1866	49	154287	Kotak Quality Overseas Equity Active FOF	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	11.5800	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1867	81	150595	Mirae Asset Global Electric & Autonomous Vehicles Equity Passive FOF	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	13.6600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1868	81	150597	Mirae Asset Global X Artificial Intelligence & Technology ETF Fund of Fund	Overseas Fund of Funds - Fund of Funds investing overseas	Direct	Growth	\N	33.6290	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1869	50	146407	ADITYA BIRLA SUN LIFE BAL BHAVISHYA YOJNA	Solution Oriented Scheme - Children’s Fund	Direct	Growth	\N	22.1500	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1870	69	153171	Baroda BNP Paribas Children's Fund	Solution Oriented Scheme - Children’s Fund	Direct	Growth	\N	10.8884	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1871	2	119066	HDFC Children's Fund	Solution Oriented Scheme - Children’s Fund	Direct	Growth	\N	311.4070	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1872	5	120579	ICICI Prudential Children's Fund	Solution Oriented Scheme - Children’s Fund	Direct	Growth	\N	338.3600	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1873	64	120285	LIC MF Children's Fund	Solution Oriented Scheme - Children’s Fund	Direct	Growth	\N	36.3998	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1874	6	148490	SBI Children's Fund - Investment Plan	Solution Oriented Scheme - Children’s Fund	Direct	Growth	\N	51.2379	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1875	6	119719	SBI CHILDREN'S FUND - SAVINGS PLAN	Solution Oriented Scheme - Children’s Fund	Direct	Growth	\N	128.6626	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1876	55	119312	Tata Childrens Fund	Solution Oriented Scheme - Children’s Fund	Direct	Growth	\N	58.9156	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1877	57	152219	Union Children's Fund	Solution Oriented Scheme - Children’s Fund	Direct	Growth	\N	12.4100	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1878	67	120724	UTI Children's Equity Fund	Solution Oriented Scheme - Children’s Fund	Direct	Growth	\N	86.5668	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1879	67	120771	UTI Children's Hybrid Fund	Solution Oriented Scheme - Children’s Fund	Direct	Growth	\N	40.1909	2026-10-23	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1880	50	146575	Aditya Birla Sun Life Retirement Fund-The 30s Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	24.1980	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1881	50	146930	Aditya Birla Sun Life Retirement Fund-The 40s Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	20.7520	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1882	50	146940	Aditya Birla Sun Life Retirement Fund-The 50s Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	16.4985	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1883	50	146943	Aditya Birla Sun Life Retirement Fund-The 50s Plus-Debt Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	14.8641	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1884	51	152102	BANDHAN RETIREMENT FUND	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	12.7960	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1885	47	118548	Franklin India Retirement Fund	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	235.7257	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1886	5	146721	ICICI Prudential Retirement Fund Hybrid Aggressive Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	29.0900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1887	5	146716	ICICI Prudential Retirement Fund Hybrid Conservative Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	19.7140	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1888	5	146727	ICICI Prudential Retirement Fund Pure Debt Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	17.0930	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1889	5	146349	ICICI Prudential Retirement Fund Pure Equity Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	36.6200	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1890	3	133569	Nippon India Retirement Fund- Income Generation Scheme	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	22.7502	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1891	3	133568	Nippon India Retirement Fund- Wealth Creation Scheme	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	30.4376	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1892	53	152537	PGIM India Retirement Fund	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	12.0900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1893	6	148685	SBI Retirement Benefit Fund - Aggressive Hybrid Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	19.9375	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1894	6	148683	SBI Retirement Benefit Fund - Aggressive Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	20.6764	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1895	6	148690	SBI Retirement Benefit Fund - Conservative Hybrid Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	16.0409	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1896	6	148688	SBI Retirement Benefit Fund - Conservative Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	14.8529	2026-10-31	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1897	55	119256	Tata Retirement Savings Fund-Conservative Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	37.8735	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1899	55	119251	Tata Retirement Savings Fund-Progressive Plan	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	78.8951	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1900	57	150554	Union Retirement Fund	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	16.4300	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1901	67	120766	UTI Retirement Fund	Solution Oriented Scheme - Retirement Fund	Direct	Growth	\N	53.4703	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1902	46	147825	Axis Retirement Fund - Aggressive Plan	Solution Oriented Schemes ** - Retirement Fund	Direct	Growth	\N	19.5900	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1903	46	147830	Axis Retirement Fund - Conservative Plan	Solution Oriented Schemes ** - Retirement Fund	Direct	Growth	\N	17.1925	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1904	46	147826	Axis Retirement Fund - Dynamic Plan	Solution Oriented Schemes ** - Retirement Fund	Direct	Growth	\N	20.9400	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1905	69	152628	Baroda BNP Paribas Retirement Fund	Solution Oriented Schemes ** - Retirement Fund	Direct	Growth	\N	11.5212	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1906	2	136094	HDFC Retirement Fund - Equity Plan	Solution Oriented Schemes ** - Retirement Fund	Direct	Growth	\N	53.6230	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1907	2	136465	HDFC Retirement Fund - Hybrid-Debt Plan	Solution Oriented Schemes ** - Retirement Fund	Direct	Growth	\N	24.4390	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
1908	2	136464	HDFC Retirement Fund - Hybrid-Equity Plan	Solution Oriented Schemes ** - Retirement Fund	Direct	Growth	\N	41.1660	2026-10-30	\N	\N	\N	\N	\N	2026-11-01 14:25:44.661134+05:30	2026-11-01 14:25:59.18031+05:30
\.


--
-- Data for Name: securities; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.securities (id, isin, name, ticker, asset_type, sector, market_cap_category, created_at, updated_at) FROM stdin;
5	INE090A01021	ICICI Bank Limited	ICICIBANK	EQUITY	Banks	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:10.657023+05:30
24	INE120A01034	Carborundum Universal Limited	CARBORUNIV	EQUITY	Industrial Products	Small Cap	2026-10-31 21:01:24.048983+05:30	2026-11-02 14:15:46.625132+05:30
1	INE040A01034	HDFC Bank Limited	HDFCBANK	EQUITY	Banks	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:10.657023+05:30
7	INE154A01025	ITC Limited	ITC	EQUITY	Diversified FMCG	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:06.390952+05:30
12	INE296A01024	Bajaj Finance Limited	BAJFINANCE	EQUITY	Finance	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:06.390952+05:30
2	INE002A01018	Reliance Industries Limited	RELIANCE	EQUITY	Petroleum Products	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:10.657023+05:30
9	INE062A01020	State Bank of India	SBIN	EQUITY	Banks	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-02 14:40:01.319475+05:30
10	INE238A01034	Axis Bank Limited	AXISBANK	EQUITY	Banks	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-02 14:40:01.319475+05:30
652	INE127D01025	HDFC Asset Management Co. Ltd.	\N	EQUITY	Capital Markets	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
653	INE358A01014	Abbott India Ltd.	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
654	INE414G01012	Muthoot Finance Ltd.	\N	EQUITY	Finance	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
3	INE467B01029	Tata Consultancy Services Limited	TCS	EQUITY	IT - Software	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:06.390952+05:30
656	INE226A01021	Voltas Ltd.	\N	EQUITY	Consumer Durables	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
16	INE591G01017	Coforge Ltd.	COFORGE	EQUITY	IT - Software	Mid Cap	2026-10-31 21:01:24.048983+05:30	2026-11-01 19:46:23.69111+05:30
658	INE139A01034	National Aluminium Company Ltd.	\N	EQUITY	Non - Ferrous Metals	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
660	INE237A01028	Kotak Mahindra Bank Ltd.	\N	EQUITY	Banks	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
661	INE070A01015	Shree Cement Ltd.	\N	EQUITY	Cement & Cement Products	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
662	INE068V01023	Gland Pharma Ltd.	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
663	INE797F01020	Jubilant Foodworks Ltd.	\N	EQUITY	Leisure Services	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
664	INE548C01032	Emami Ltd.	\N	EQUITY	Personal Products	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
666	INE931S01010	Adani Energy Solutions Ltd.	\N	EQUITY	Power	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
668	INE387A01021	Sundram Fasteners Ltd.	\N	EQUITY	Auto Components	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
679	INE123W01016	SBI Life Insurance Company Limited	\N	EQUITY	Insurance	\N	2026-11-01 19:46:23.69111+05:30	2026-11-02 14:40:01.319475+05:30
670	INE121J01017	Indus Towers Ltd.	\N	EQUITY	Telecom - Services	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
671	INE102D01028	Godrej Consumer Products Ltd.	\N	EQUITY	Personal Products	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
672	INE217B01036	Kajaria Ceramics Ltd.	\N	EQUITY	Consumer Durables	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
667	INE361B01024	Divi's Laboratories Limited	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:23.69111+05:30	2026-11-03 10:13:07.5075+05:30
18	INE849A01020	Trent Limited	TRENT	EQUITY	Retailing	Mid Cap	2026-10-31 21:01:24.048983+05:30	2026-11-02 14:40:01.319475+05:30
14	INE171A01029	The Federal Bank Limited	FEDERALBNK	EQUITY	Banks	Mid Cap	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:07.5075+05:30
659	INE047A01021	Grasim Industries Limited	\N	EQUITY	Cement & Cement Products	\N	2026-11-01 19:46:23.69111+05:30	2026-11-03 10:13:07.5075+05:30
673	INE749A01030	Jindal Steel & Power Ltd.	\N	EQUITY	Ferrous Metals	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
674	INE405E01023	UNO Minda Ltd.	\N	EQUITY	Auto Components	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
4	INE009A01021	Infosys Limited	INFY	EQUITY	IT - Software	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:10.657023+05:30
22	INE372A01015	Apar Industries Limited	APARINDS	EQUITY	Electrical Equipment	Small Cap	2026-10-31 21:01:24.048983+05:30	2026-11-02 14:15:46.625132+05:30
8	INE018A01030	Larsen & Toubro Limited	LT	EQUITY	Construction	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:10.657023+05:30
6	INE397D01024	Bharti Airtel Limited	BHARTIARTL	EQUITY	Telecom - Services	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:10.657023+05:30
23	INE04I401011	KPIT Technologies Limited	KPITTECH	EQUITY	IT - Software	Small Cap	2026-10-31 21:01:24.048983+05:30	2026-11-02 14:15:46.625132+05:30
676	INE201P01022	G R Infra projects Ltd.	\N	EQUITY	Construction	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
13	INE262H01013	Persistent Systems Limited	PERSISTENT	EQUITY	Information Technology	Mid Cap	2026-10-31 21:01:24.048983+05:30	2026-10-31 21:03:49.481181+05:30
25	INE745G01035	Multi Commodity Exchange of India Limited	MCX	EQUITY	Financial Services	Small Cap	2026-10-31 21:01:24.048983+05:30	2026-11-02 14:15:46.625132+05:30
15	INE299A01018	Cummins India Limited	CUMMINSIND	EQUITY	Capital Goods	Mid Cap	2026-10-31 21:01:24.048983+05:30	2026-10-31 21:03:49.481181+05:30
17	INE455K01017	Polycab India Limited	POLYCAB	EQUITY	Capital Goods	Mid Cap	2026-10-31 21:01:24.048983+05:30	2026-10-31 21:03:49.481181+05:30
19	INE676A01010	Tata Elxsi Limited	TATAELXSI	EQUITY	Information Technology	Mid Cap	2026-10-31 21:01:24.048983+05:30	2026-10-31 21:03:49.481181+05:30
20	INE288B01029	Deepak Nitrite Limited	DEEPAKNTR	EQUITY	Chemicals	Mid Cap	2026-10-31 21:01:24.048983+05:30	2026-10-31 21:03:49.481181+05:30
677	INE342J01019	ZF Commercial Vehicle Control Systems India Ltd.	\N	EQUITY	Auto Components	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
678	INE813H01021	Torrent Power Ltd.	\N	EQUITY	Power	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
681	INE012A01025	ACC Ltd.	\N	EQUITY	Cement & Cement Products	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
26	INE741K01010	CreditAccess Grameen Limited	CREDITACC	EQUITY	Financial Services	Small Cap	2026-10-31 21:01:24.048983+05:30	2026-10-31 21:03:49.481181+05:30
27	INE269A01021	Sonata Software Limited	SONATSOFTW	EQUITY	Information Technology	Small Cap	2026-10-31 21:01:24.048983+05:30	2026-10-31 21:03:49.481181+05:30
682	INE761H01022	Page Industries Ltd.	\N	EQUITY	Textiles & Apparels	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
683	INE585B01010	Maruti Suzuki India Ltd.	\N	EQUITY	Automobiles	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
684	INE540L01014	Alkem Laboratories Ltd.	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
28	INE732A01036	Kirloskar Brothers Limited	KIRLOSBROS	EQUITY	Capital Goods	Small Cap	2026-10-31 21:01:24.048983+05:30	2026-10-31 21:03:49.481181+05:30
685	INE472A01039	Blue Star Ltd.	\N	EQUITY	Consumer Durables	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
31	US0231351067	Amazon.com Inc.	AMZN	FOREIGN_EQUITY	Broadline Retail	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:06.390952+05:30
687	INE148O01028	Delhivery Ltd.	\N	EQUITY	Transport Services	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
688	INE011K01018	Tega Industries Ltd.	\N	EQUITY	Industrial Manufacturing	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
689	INE149A01033	Cholamandalam Financial Holdings Ltd.	\N	EQUITY	Finance	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
690	INE214T01019	LTIMindtree Ltd.	\N	EQUITY	IT - Software	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
691	INE262H01021	Persistent Systems Ltd.	\N	EQUITY	IT - Software	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
692	INE463A01038	Berger Paints India Ltd.	\N	EQUITY	Consumer Durables	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
693	INE343G01021	Bharti Hexacom Ltd.	\N	EQUITY	Telecom - Services	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
696	INE177A01018	Ingersoll Rand (India) Ltd.	\N	EQUITY	Industrial Products	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
697	INE686F01025	United Breweries Ltd.	\N	EQUITY	Beverages	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
699	INE600L01024	Dr. Lal Path labs Ltd.	\N	EQUITY	Healthcare Services	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
700	INE325A01013	Timken India Ltd.	\N	EQUITY	Industrial Products	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
701	INE00FF01017	Ami Organics Ltd.	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
702	INE136S01016	Neogen Chemicals Ltd.	\N	EQUITY	Chemicals & Petrochemicals	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
21	INE974X01010	Tube Investments of India Limited	TIINDIA	EQUITY	Auto Components	Small Cap	2026-10-31 21:01:24.048983+05:30	2026-11-02 14:15:46.625132+05:30
32	INF247L01031	Motilal Oswal Nasdaq 100 ETF	MON100	MUTUAL_FUND_OR_ETF	Exchange Traded Fund	Unlisted/Cash	2026-10-31 21:01:24.048983+05:30	2026-11-01 14:52:41.22553+05:30
704	INE084A01016	Bank of India	\N	EQUITY	Banks	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
705	INE473B01035	Hatsun Agro Product Ltd.	\N	EQUITY	Food Products	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
706	INE845D01014	Ganesha Ecosphere Ltd.	\N	EQUITY	Textiles & Apparels	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
707	INE118D01016	Nuvoco Vistas Corporation Ltd.	\N	EQUITY	Cement & Cement Products	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
708	INE0FS801015	Motherson Sumi Wiring India Ltd.	\N	EQUITY	Auto Components	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
709	INE916U01025	Sheela Foam Ltd.	\N	EQUITY	Consumer Durables	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
710	INE959A01019	Privi Speciality Chemicals Ltd.	\N	EQUITY	Chemicals & Petrochemicals	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
711	INE131B01039	Relaxo Footwears Ltd.	\N	EQUITY	Consumer Durables	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
736	INE745G01043	Multi Commodity Exchange of India Limited	\N	EQUITY	Capital Markets	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
713	INE299U01018	Crompton Greaves Consumer Electricals Ltd.	\N	EQUITY	Consumer Durables	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
714	INE075A01022	Wipro Ltd.	\N	EQUITY	IT - Software	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
716	INE246F01010	Gujarat State Petronet Ltd.	\N	EQUITY	Gas	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
717	INE970X01018	Lemon Tree Hotels Ltd.	\N	EQUITY	Leisure Services	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
718	INE220G01021	Jindal Stainless Ltd.	\N	EQUITY	Ferrous Metals	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
719	INE671A01010	Honeywell Automation India Ltd.	\N	EQUITY	Industrial Manufacturing	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
720	INE634S01028	Mankind Pharma Ltd.	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
721	INE183A01024	Finolex Industries Ltd.	\N	EQUITY	Industrial Products	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
722	INE052E01015	Gayatri Bioorganics Ltd.	\N	EQUITY	Chemicals & Petrochemicals	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
723	INE122R01018	Manpasand Beverages Ltd.	\N	EQUITY	Beverages	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
724	INE703F01010	Numero Uno International Ltd.	\N	EQUITY	IT - Services	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
725	INE114B01019	Padmini Technologies Ltd.	\N	EQUITY	Diversified	\N	2026-11-01 19:46:23.69111+05:30	2026-11-01 19:46:23.69111+05:30
33	IN0020230085	7.18% Government of India (14/08/2033)	718GS2033	DEBT	Sovereign	Unlisted/Cash	2026-10-31 21:01:24.048983+05:30	2026-11-01 19:46:24.368007+05:30
30	US02079K3059	Alphabet Inc. Class A	GOOGL	FOREIGN_EQUITY	Internet & Direct Marketing	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:06.390952+05:30
29	US5949181045	Microsoft Corporation	MSFT	FOREIGN_EQUITY	Software Products	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:06.390952+05:30
727	INE191B01025	Welspun Corp Limited	\N	EQUITY	Industrial Products	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
694	INE947Q01028	Laurus Labs Limited	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:23.69111+05:30	2026-11-03 10:13:07.5075+05:30
730	INE457A01014	Bank of Maharashtra	\N	EQUITY	Banks	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
732	INE777K01022	R R Kabel Limited	\N	EQUITY	Industrial Products	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
733	INE685A01028	Torrent Pharmaceuticals Limited	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
734	INE036D01028	Karur Vysya Bank Limited	\N	EQUITY	Banks	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
735	INE614B01018	The Karnataka Bank Limited	\N	EQUITY	Banks	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
746	INE570L01029	Sai Life Sciences Limited	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
759	INE556F08KW0	7.42% Small Industries Dev Bank of India (12/03/2029) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
760	INE261F08ES8	7.01% National Bank For Agriculture and Rural Development (16/03/2029) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
761	INE091A07208	8.5% Nirma Limited (07/04/2027) **	\N	DEBT	CRISIL AA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
762	INE725H08204	8.35% Tata Projects Limited (22/07/2027) **	\N	DEBT	FITCH AA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
763	INE814H07190	8% Adani Power Limited (27/01/2028) **	\N	DEBT	CRISIL AA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
764	INE118D08078	7.70% Nuvoco Vistas Corporation Limited (18/09/2028)	\N	DEBT	CRISIL AA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
765	INE020B08EK4	7.46% REC Limited (30/06/2028) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
766	INE033L07IW4	8.2% Tata Capital Housing Finance Limited (25/09/2029)	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
767	INE094A08135	7.64% Hindustan Petroleum Corporation Limited (04/11/2027) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
768	INE721A07SL9	8.7% Shriram Finance Limited (09/04/2028) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
769	INE205A08038	9.40% Vedanta Aluminium Metal Limited (20/02/2027)	\N	DEBT	ICRA AA+	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
770	INE432R07455	8.60% Truhome Finance Limited (27/08/2027) **	\N	DEBT	FITCH AA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
771	INE018A08BE9	7.725% Larsen & Toubro Limited (28/04/2028) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
772	INE248U07GA9	8.75% 360 One Prime Limited (10/09/2027) **	\N	DEBT	ICRA AA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
773	INE115A07QW5	7.74% LIC Housing Finance Limited (11/02/2028) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
774	INE481G08123	7.34% UltraTech Cement Limited (03/03/2028) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
775	INE522D07CK1	8.60% Manappuram Finance Limited (24/03/2028) **	\N	DEBT	CRISIL AA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
776	INE134E08NO0	7.44% Power Finance Corporation Limited (15/01/2030) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
777	INE094A08150	7.74% Hindustan Petroleum Corporation Limited (02/03/2028) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
778	INE242A08569	7.25% Indian Oil Corporation Limited (05/01/2030) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
779	INE481G08156	7.22% UltraTech Cement Limited (02/02/2029) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
780	IN0020250067	6.01% Government of India (21/07/2030)	\N	DEBT	Sovereign	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
781	INE572E07183	8.15% PNB Housing Finance Limited (29/07/2027) **	\N	DEBT	CARE AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
782	INE514E08GE8	7.35% Export Import Bank of India (27/07/2028) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
783	INE883F07389	8.37% Aadhar Housing Finance Limited (29/05/2028) **	\N	DEBT	ICRA AA+	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
784	INE516Y07444	6.75% Piramal Finance Limited (26/09/2031)	\N	DEBT	ICRA AA+	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
785	IN1520180309	8.38% State Government Securities (27/02/2029)	\N	DEBT	Sovereign	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
786	IN0020230135	7.32% Government of India (13/11/2030)	\N	DEBT	Sovereign	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
787	INE205A08046	9.31% Vedanta Limited (03/12/2027) **	\N	DEBT	CRISIL AA+	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
789	INE357L07457	8.50% Nomura Capital India Pvt Limited (21/10/2026) **	\N	DEBT	FITCH AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
790	INE634S07033	7.97% Mankind Pharma Limited (16/11/2027) **	\N	DEBT	CRISIL AA+	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
791	INE936D07182	7.90% Jamnagar Utilities & Power Private Limited (10/08/2028) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
792	INE261F08EM1	7.53% National Bank For Agriculture and Rural Development (24/03/2028)	\N	DEBT	ICRA AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
793	INE0CCU07165	7% Mindspace Business Parks REIT (14/09/2027) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
794	INE685A07132	7.45% Torrent Pharmaceuticals Limited (19/01/2028) **	\N	DEBT	ICRA AA+	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
795	INE916DA7TM9	7.97% Kotak Mahindra Prime Limited (24/08/2029) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
796	INE403D08272	7.35% Bharti Telecom Limited (15/10/2027) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
797	INE041007167	7.21% Embassy Office Parks REIT (17/03/2028) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
798	INE377Y07672	7.53% Bajaj Housing Finance Limited (28/09/2029)	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
799	INE296A07TN6	7.07% Bajaj Finance Limited (21/09/2028) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
800	INE053F07BC1	8.35% Indian Railway Finance Corporation Limited (13/03/2029) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
801	IN0020240050	7.04% Government of India (03/06/2029)	\N	DEBT	Sovereign	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
802	INE752E08692	7.56% Power Grid Corporation of India Limited (31/03/2033) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
803	IN1520200297	7.11% State Government Securities (17/03/2031)	\N	DEBT	Sovereign	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
804	INE556F08KY6	7.39% Small Industries Dev Bank of India (21/03/2030) **	\N	DEBT	CRISIL AAA	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
805	INE103D08021	6.79% Bharat Sanchar Nigam Limited (23/09/2030) **	\N	DEBT	CRISIL AAA(CE)	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
806	IN0020220037	7.38% Government of India (20/06/2027)	\N	DEBT	Sovereign	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
807	INE20NI15039	Vajra Trust (20/01/2029) **	\N	DEBT	CRISIL AAA(SO)	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
808	INE1CBK15029	India Universal Trust (21/11/2027) **	\N	DEBT	CRISIL AAA(SO)	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
809	INF0RQ622028	Corporate Debt Market Development Fund #	\N	MUTUAL_FUND_OR_ETF	Diversified	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
810	INE528G08394	9% Yes Bank Limited (18/10/2025)^	\N	DEBT	ICRA D	\N	2026-11-01 19:46:24.368007+05:30	2026-11-01 19:46:24.368007+05:30
816	INE296A01032	Bajaj Finance Limited	\N	EQUITY	Finance	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
817	INE298A01020	Cummins India Limited	\N	EQUITY	Industrial Products	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
820	INE758T01015	Eternal Limited	\N	EQUITY	Retailing	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
821	INE101A01026	Mahindra & Mahindra Limited	\N	EQUITY	Automobiles	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
822	INE121A01024	Cholamandalam Invest & Finance Co Ltd	\N	EQUITY	Finance	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
823	INE721A01047	Shriram Finance Limited	\N	EQUITY	Finance	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
824	INE669C01036	Tech Mahindra Limited	\N	EQUITY	IT - Software	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
827	INE263A01024	Bharat Electronics Limited	\N	EQUITY	Aerospace & Defense	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
828	INE0V6F01027	Hyundai Motor India Limited	\N	EQUITY	Automobiles	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
831	INE237A01036	Kotak Mahindra Bank Limited	\N	EQUITY	Banks	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
834	INE346A01027	ICICI Prudential AMC Ltd	\N	EQUITY	Capital Markets	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
836	INE324D01010	LG Electronics India Limited	\N	EQUITY	Consumer Durables	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
838	INE1CDF01017	Vedanta Aluminium Metal Limited	\N	EQUITY	Non - Ferrous Metals	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
839	INE089A01031	Dr. Reddy's Laboratories Limited	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
703	INE081A01020	Tata Steel Limited	\N	EQUITY	Ferrous Metals	\N	2026-11-01 19:46:23.69111+05:30	2026-11-02 14:40:01.319475+05:30
841	INE118H01025	BSE Ltd	\N	EQUITY	Capital Markets	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
843	INE200A01026	GE Vernova T&D India Limited	\N	EQUITY	Electrical Equipment	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
669	INE038A01020	Hindalco Industries Limited	\N	EQUITY	Non - Ferrous Metals	\N	2026-11-01 19:46:23.69111+05:30	2026-11-02 14:40:01.319475+05:30
845	INE721I01024	National Stock Exchange of India Limited	\N	EQUITY	Capital Markets	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
846	INE066A01021	Eicher Motors Limited	\N	EQUITY	Automobiles	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
11	INE030A01027	Hindustan Unilever Limited	HINDUNILVR	EQUITY	Diversified FMCG	Large Cap	2026-10-31 21:01:24.048983+05:30	2026-11-02 14:40:01.319475+05:30
848	INE733E01010	NTPC Limited	\N	EQUITY	Power	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
695	INE208A01029	Ashok Leyland Limited	\N	EQUITY	Agricultural, Commercial & Construction Vehicles	\N	2026-11-01 19:46:23.69111+05:30	2026-11-02 14:40:01.319475+05:30
850	INE823G01014	JK Cement Limited	\N	EQUITY	Cement & Cement Products	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
852	INE640G01020	SBI Funds Management Ltd	\N	EQUITY	Capital Markets	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
853	INE066F01020	Hindustan Aeronautics Limited	\N	EQUITY	Aerospace & Defense	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
854	INE00H001014	SWIGGY LIMITED	\N	EQUITY	Retailing	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
855	INE027H01010	Max Healthcare Institute Limited	\N	EQUITY	Healthcare Services	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
743	INE323A01026	Bosch Limited	\N	EQUITY	Auto Components	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
34	IN-CASH-TREPS	TREPS / Reverse Repo & Net Receivables	TREPS_CASH	CASH_EQUIVALENT	TREPS	Unlisted/Cash	2026-10-31 21:01:24.048983+05:30	2026-11-03 10:13:10.657023+05:30
754	INE010B01027	Zydus Lifesciences Limited	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
756	INE881D01027	Oracle Financial Services Software Limited	\N	EQUITY	IT - Software	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
757	IN002025Z393	364 Days Tbill (MD 25/12/2026)	\N	DEBT	Sovereign	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
1009	SYN-CLEARINGCORP	Clearing Corporation of India Ltd	\N	CASH_EQUIVALENT	Cash & Equivalents	Unlisted/Cash	2026-11-02 13:53:18.619626+05:30	2026-11-03 10:13:07.5075+05:30
856	INE2KCE01013	Kwality Wall’s (India) Limited	\N	EQUITY	Food Products	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
857	INTREP011026	TREPS 01-OCT-2026	\N	DEBT	Cash & Equivalents	\N	2026-11-01 19:46:24.596618+05:30	2026-11-02 14:40:01.319475+05:30
976	SYN-NET-RECEIVABLES	Net Receivables / (Payables)	\N	CASH_EQUIVALENT	Cash & Equivalents	Unlisted/Cash	2026-11-02 13:51:12.429784+05:30	2026-11-03 10:13:07.5075+05:30
737	INE463V01026	Anand Rathi Wealth Limited	\N	EQUITY	Capital Markets	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
738	INE944F01028	Radico Khaitan Limited	\N	EQUITY	Beverages	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
739	INE101D01020	Granules India Limited	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
740	INE917I01010	Bajaj Auto Limited	\N	EQUITY	Automobiles	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
741	INE775A01035	Samvardhana Motherson International Limited	\N	EQUITY	Auto Components	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
742	INE976G01028	RBL Bank Limited	\N	EQUITY	Banks	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
712	INE073K01018	Sona BLW Precision Forgings Limited	\N	EQUITY	Auto Components	\N	2026-11-01 19:46:23.69111+05:30	2026-11-03 10:13:07.5075+05:30
745	INE280A01028	Titan Company Limited	\N	EQUITY	Consumer Durables	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
747	INE572E01012	PNB Housing Finance Limited	\N	EQUITY	Finance	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
748	INE406A01037	Aurobindo Pharma Limited	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
686	INE388Y01029	FSN E-Commerce Ventures Limited	\N	EQUITY	Retailing	\N	2026-11-01 19:46:23.69111+05:30	2026-11-03 10:13:07.5075+05:30
750	INE465A01025	Bharat Forge Limited	\N	EQUITY	Auto Components	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
751	INE437A01024	Apollo Hospitals Enterprise Limited	\N	EQUITY	Healthcare Services	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
752	INE0CZ201020	Anthem Biosciences Limited	\N	EQUITY	Pharmaceuticals & Biotechnology	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
753	INE019C01026	Himadri Speciality Chemical Limited	\N	EQUITY	Chemicals & Petrochemicals	\N	2026-11-01 19:46:24.33075+05:30	2026-11-03 10:13:07.5075+05:30
\.


--
-- Name: amcs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.amcs_id_seq', 121, true);


--
-- Name: batch_sync_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.batch_sync_logs_id_seq', 101, true);


--
-- Name: fund_holdings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.fund_holdings_id_seq', 1440, true);


--
-- Name: mutual_funds_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.mutual_funds_id_seq', 3835, true);


--
-- Name: securities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.securities_id_seq', 1422, true);


--
-- Name: amcs amcs_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.amcs
    ADD CONSTRAINT amcs_code_key UNIQUE (code);


--
-- Name: amcs amcs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.amcs
    ADD CONSTRAINT amcs_pkey PRIMARY KEY (id);


--
-- Name: batch_sync_logs batch_sync_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.batch_sync_logs
    ADD CONSTRAINT batch_sync_logs_pkey PRIMARY KEY (id);


--
-- Name: fund_holdings fund_holdings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fund_holdings
    ADD CONSTRAINT fund_holdings_pkey PRIMARY KEY (id);


--
-- Name: mutual_funds mutual_funds_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.mutual_funds
    ADD CONSTRAINT mutual_funds_pkey PRIMARY KEY (id);


--
-- Name: mutual_funds mutual_funds_scheme_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.mutual_funds
    ADD CONSTRAINT mutual_funds_scheme_code_key UNIQUE (scheme_code);


--
-- Name: securities securities_isin_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.securities
    ADD CONSTRAINT securities_isin_key UNIQUE (isin);


--
-- Name: securities securities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.securities
    ADD CONSTRAINT securities_pkey PRIMARY KEY (id);


--
-- Name: fund_holdings unique_fund_security_month; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fund_holdings
    ADD CONSTRAINT unique_fund_security_month UNIQUE (mutual_fund_id, security_id, holding_date);


--
-- Name: idx_batch_sync_logs_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_batch_sync_logs_date ON public.batch_sync_logs USING btree (holding_date DESC);


--
-- Name: idx_batch_sync_logs_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_batch_sync_logs_status ON public.batch_sync_logs USING btree (status);


--
-- Name: idx_holdings_holding_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_holdings_holding_date ON public.fund_holdings USING btree (holding_date DESC);


--
-- Name: idx_holdings_security_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_holdings_security_date ON public.fund_holdings USING btree (security_id, holding_date DESC);


--
-- Name: idx_mutual_funds_amc; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_mutual_funds_amc ON public.mutual_funds USING btree (amc_id);


--
-- Name: idx_mutual_funds_category; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_mutual_funds_category ON public.mutual_funds USING btree (category);


--
-- Name: idx_securities_asset_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_securities_asset_type ON public.securities USING btree (asset_type);


--
-- Name: batch_sync_logs batch_sync_logs_mutual_fund_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.batch_sync_logs
    ADD CONSTRAINT batch_sync_logs_mutual_fund_id_fkey FOREIGN KEY (mutual_fund_id) REFERENCES public.mutual_funds(id) ON DELETE SET NULL;


--
-- Name: fund_holdings fund_holdings_mutual_fund_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fund_holdings
    ADD CONSTRAINT fund_holdings_mutual_fund_id_fkey FOREIGN KEY (mutual_fund_id) REFERENCES public.mutual_funds(id) ON DELETE CASCADE;


--
-- Name: fund_holdings fund_holdings_security_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fund_holdings
    ADD CONSTRAINT fund_holdings_security_id_fkey FOREIGN KEY (security_id) REFERENCES public.securities(id) ON DELETE RESTRICT;


--
-- Name: mutual_funds mutual_funds_amc_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.mutual_funds
    ADD CONSTRAINT mutual_funds_amc_id_fkey FOREIGN KEY (amc_id) REFERENCES public.amcs(id) ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict wtuW2eCD4XfPNMdkfMX6qL8DwSKp5sglj1l8eR4hCThZh2LkEvdxAOCtMau1kIB

