DO $$
DECLARE
    tabela text;
    papel text;
    privilegio text;
    total integer := 0;
BEGIN
    FOREACH tabela IN ARRAY ARRAY[
        'connections',
        'folders',
        'meetings',
        'profiles',
        'social_posts',
        'social_post_participants'
    ]
    LOOP
        FOREACH papel IN ARRAY ARRAY[
            'anon',
            'authenticated'
        ]
        LOOP
            FOREACH privilegio IN ARRAY ARRAY[
                'TRUNCATE',
                'REFERENCES',
                'TRIGGER'
            ]
            LOOP
                IF has_table_privilege(
                    papel,
                    'public.' || tabela,
                    privilegio
                ) THEN
                    RAISE EXCEPTION
                        'Unexpected privilege: % / % / %',
                        tabela, papel, privilegio;
                END IF;

                total := total + 1;
            END LOOP;
        END LOOP;
    END LOOP;

    RAISE NOTICE '% privilege checks passed', total;
END;
$$;
