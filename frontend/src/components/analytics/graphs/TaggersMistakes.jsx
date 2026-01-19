import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import ChartPanel from './ChartPanel.jsx'


const TaggersMistakes = ({ categories = [], taggerStats = [] }) => {
    const options = {
        chart: {
            type: "column",
        },
        title: {
            text: "טעויות לכל מתייג",
        },
        subtitle: {
            text: "כמות הטעויות שביצע כל מתייג בהשוואה לתג המומחה",
        },
        xAxis: {
            categories: categories,
            title: { text: "Tagger" },
        },
        yAxis: {
            min: 0,
            title: { text: "כמות טעויות" },
        },
        tooltip: {
            pointFormat: `<b>{point.y}</b> mistakes`,
        },
        series: [
            {
                name: "טעויות",
                data: taggerStats.map((x) => x.mistakes),
                color: "red",

            },
        ],
    };
    return (
        <ChartPanel
            title="ניתוח מתייגים"
            subtitle="יחס תיוגים"
            loading={false}

        >
            <HighchartsReact highcharts={Highcharts} options={options} />
        </ChartPanel>
    )
}

export default TaggersMistakes
