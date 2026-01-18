import Highcharts, { color, x } from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import { fetchAllTaggers, fetchAllTags, fetchTagsLogs } from '../../services/taggerService.js'
import { useQuery } from "@tanstack/react-query";


const Analytics = () => {
    const {
        data: taggers,
    } = useQuery({
        queryKey: ["taggers"],
        queryFn: fetchAllTaggers,
    });

    const {
        data: tags,
    } = useQuery({
        queryKey: ["tags"],
        queryFn: fetchAllTags,
    });
    const {
        data: tagLogs,
    } = useQuery({
        queryKey: ["tagLogs"],
        queryFn: fetchTagsLogs,
    });


    const regularTaggers = taggers ? taggers.filter(tagger => !tagger.is_admin) : [];
    const taggerStats = regularTaggers.map(tagger => {
        const tweetsOfTagger = tags ? tags.filter(tag => tag.first_tagger_id === tagger.tagger_id || tag.second_tagger_id === tagger.tagger_id) : [];
        const tweetsTagged = tags ? tags.filter(tag => (tag.label_first_tagger && tag.first_tagger_id === tagger.tagger_id) || (tag.label_second_tagger && tag.second_tagger_id === tagger.tagger_id)) : [];
        const positiveTags = tags ? tags.filter(tag => ((tag.label_first_tagger && tag.first_tagger_id === tagger.tagger_id && tag.label_first_tagger === "positive") || (tag.label_second_tagger && tag.second_tagger_id === tagger.tagger_id && tag.label_second_tagger === "positive"))) : [];
        const negativeTags = tags ? tags.filter(tag => ((tag.label_first_tagger && tag.first_tagger_id === tagger.tagger_id && tag.label_first_tagger === "negative") || (tag.label_second_tagger && tag.second_tagger_id === tagger.tagger_id && tag.label_second_tagger === "negative"))) : [];
        const mistakes = tags ? tags.filter(tag => ((tag.expert_tag && tag.label_first_tagger && tag.first_tagger_id === tagger.tagger_id && tag.label_first_tagger !== tag.expert_tag) || (tag.expert_tag && tag.label_second_tagger && tag.second_tagger_id === tagger.tagger_id && tag.label_second_tagger !== tag.expert_tag))) : [];
        const tagCount = tweetsOfTagger.length;
        const taggedCount = tweetsTagged.length;
        const mistakeCount = mistakes.length;
        return {
            taggerName: tagger.tagger_name,
            totalTweets: tagCount,
            taggedTweets: taggedCount,
            positiveTags: positiveTags.length,
            negativeTags: negativeTags.length,
            mistakes: mistakeCount,
        };
    });
    console.log(taggerStats);
    const categories = taggerStats.map(stat => stat.taggerName);
    const total = taggerStats.map(stat => stat.totalTweets);
    const tagged = taggerStats.map(stat => stat.taggedTweets);
    const remaining = taggerStats.map(stat => stat.totalTweets - stat.taggedTweets);
    const completionPercentages = taggerStats.map(stat => stat.totalTweets === 0 ? 0 : (stat.taggedTweets / stat.totalTweets) * 100);
    const options = {
        chart: { type: "column" },
        title: { text: "Tagger Performance" },
        xAxis: { categories },
        yAxis: {
            min: 0,
            title: { text: "Number of Tags" },
        },
        series: [
            {
                name: "Tagged",
                data: tagged,
                color: "blue"
            },
            {
                name: "Total",
                data: total,
                color: "orange"
            },
        ],
    };

    const options2 = {
        chart: { type: "column" },
        title: { text: "Tagging Progress" },
        xAxis: { categories },
        yAxis: {
            min: 0,
            title: { text: "Total Tasks" },
            stackLabels: {
                enabled: true,
            },
        },
        plotOptions: {
            column: {
                stacking: "normal",
            },
        },
        series: [
            {
                name: "Tagged",
                data: tagged,
            },
            {
                name: "Remaining",
                data: remaining,
            },
        ],
    };

    const options3 = {
        chart: {
            type: "column",
        },

        title: {
            text: "Tagger Completion Rate",
        },

        xAxis: {
            categories,
            title: {
                text: "Tagger",
            },
        },

        yAxis: {
            min: 0,
            max: 100,
            title: {
                text: "Completion (%)",
            },
            labels: {
                format: "{value}%",
            },
        },

        tooltip: {
            formatter: function () {
                const tagger = data[this.point.index];
                return `
        <b>${this.x}</b><br/>
        Tagged: ${tagger.tagger_count} / ${tagger.tagger_total}<br/>
        Completion: <b>${this.y}%</b>
      `;
            },
        },

        plotOptions: {
            column: {
                dataLabels: {
                    enabled: true,
                    format: "{y}%",
                },
            },
        },

        series: [
            {
                name: "Completion %",
                data: completionPercentages,
            },
        ],

        credits: {
            enabled: false,
        },
    };
    const options4 = {
        chart: {
            type: "column",
        },
        title: {
            text: "Tags summary per tagger",
        },
        xAxis: {
            categories,
            title: { text: "Tagger" },
        },
        yAxis: {
            min: 0,
            title: { text: "Total tags" },
            stackLabels: {
                enabled: true, // shows total number on top
            },
        },
        plotOptions: {
            column: {
                stacking: "normal", // makes it one column total
            },
        },
        tooltip: {
            shared: true,
        },
        series: [
            {
                name: "Positive",
                data: taggerStats.map((x) => x.positiveTags),
                color: "green",
            },
            {
                name: "Negative",
                data: taggerStats.map((x) => x.negativeTags),
                color: "red",
            },
        ],
    };
    const options5 = {
        chart: {
            type: "column",
        },
        title: {
            text: "Mistakes per tagger",
        },
        xAxis: {
            categories: categories,
            title: { text: "Tagger" },
        },
        yAxis: {
            min: 0,
            title: { text: "Mistakes" },
        },
        tooltip: {
            pointFormat: `<b>{point.y}</b> mistakes`,
        },
        series: [
            {
                name: "Mistakes",
                data: taggerStats.map((x) => x.mistakes),
                color: "red",

            },
        ],
    };

    return (
        <>
            <HighchartsReact
                highcharts={Highcharts}
                options={options}
            />
            <HighchartsReact
                highcharts={Highcharts}
                options={options3}
            />
            <HighchartsReact
                highcharts={Highcharts}
                options={options4}
            />
            <HighchartsReact
                highcharts={Highcharts}
                options={options5}
            />
        </>
    );
};


export default Analytics
