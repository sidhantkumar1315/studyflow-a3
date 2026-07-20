--
-- PostgreSQL database dump
--

\restrict 11mAPh4m50hCRSbbJ8gfbg9RljJoCXw0XG82PhAVaQhBO3Smgd3oVGNvWK7C73u

-- Dumped from database version 18.4 (eaf151e)
-- Dumped by pg_dump version 18.4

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
-- Name: tasks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tasks (
    id text NOT NULL,
    user_id text NOT NULL,
    course_id text,
    title text NOT NULL,
    type text,
    deadline timestamp with time zone NOT NULL,
    estimated_hours numeric NOT NULL,
    priority text DEFAULT 'medium'::text NOT NULL,
    status text DEFAULT 'not_started'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    password text NOT NULL,
    role text DEFAULT 'student'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Data for Name: tasks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tasks (id, user_id, course_id, title, type, deadline, estimated_hours, priority, status, created_at) FROM stdin;
t_901933a0aa02	u_42e44db06da0	c_01	Assignment 2	assignment	2026-06-27 23:59:00+00	8	high	not_started	2026-06-26 21:43:59.738711+00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, name, email, password, role, created_at) FROM stdin;
u_42e44db06da0	Sidhant Kumar	sidhant@dal.ca	$2a$10$vSZU6MTHR6EKRDkPL9CqMeO2wgZv5p7fXnkDD2wqiCukFywMnfrwK	student	2026-06-26 21:38:06.975541+00
\.


--
-- Name: tasks tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: tasks tasks_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- PostgreSQL database dump complete
--

\unrestrict 11mAPh4m50hCRSbbJ8gfbg9RljJoCXw0XG82PhAVaQhBO3Smgd3oVGNvWK7C73u

